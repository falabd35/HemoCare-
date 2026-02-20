import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const {
      userId,
      role,
      fullName,
      age,
      weight,
      hemophiliaType,
      hemophiliaSeverity,
      verificationStatus,
      verificationDocUrl,
    } = await req.json();

    if (!userId || !role || !fullName) {
      return new Response(
        JSON.stringify({ error: "userId, role, and fullName are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Build profile payload
    const profilePayload: Record<string, any> = {
      user_id: userId,
      full_name: fullName,
      updated_at: new Date().toISOString(),
    };
    if (age !== undefined && age !== "") profilePayload.age = Number(age);
    if (weight !== undefined && weight !== "") profilePayload.weight = Number(weight);
    if (hemophiliaType) profilePayload.hemophilia_type = hemophiliaType;
    if (hemophiliaSeverity) profilePayload.hemophilia_severity = hemophiliaSeverity;
    if (verificationStatus) profilePayload.verification_status = verificationStatus;
    if (verificationDocUrl) profilePayload.verification_doc_url = verificationDocUrl;

    // Retry upsert up to 3 times with delay to handle race condition
    let profileError: any = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await admin
        .from("profiles")
        .upsert(profilePayload, { onConflict: "user_id" });
      
      if (!error) {
        profileError = null;
        break;
      }
      profileError = error;
      // Wait before retrying
      if (attempt < 2) await sleep(1000);
    }

    if (profileError) throw new Error(`Profile upsert failed: ${profileError.message}`);

    // Insert the user role with retry
    let roleError: any = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await admin
        .from("user_roles")
        .insert({ user_id: userId, role })
        .select()
        .maybeSingle();

      if (!error || error.message.includes("already has a role")) {
        roleError = null;
        break;
      }
      roleError = error;
      if (attempt < 2) await sleep(1000);
    }

    if (roleError) throw new Error(`Role insert failed: ${roleError.message}`);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    // Use service role to bypass RLS — client has no session during email verification
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // 1. Upsert the profile with all provided medical data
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

    const { error: profileError } = await admin
      .from("profiles")
      .upsert(profilePayload, { onConflict: "user_id" });

    if (profileError) throw new Error(`Profile upsert failed: ${profileError.message}`);

    // 2. Insert the user role — ignore conflict if already inserted
    const { error: roleError } = await admin
      .from("user_roles")
      .insert({ user_id: userId, role })
      .select()
      .maybeSingle();

    // Ignore "already has a role" error from validate_role_insert trigger
    if (roleError && !roleError.message.includes("already has a role")) {
      throw new Error(`Role insert failed: ${roleError.message}`);
    }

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

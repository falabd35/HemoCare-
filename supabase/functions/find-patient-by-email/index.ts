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
    const { email } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: "email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: { users }, error } = await adminClient.auth.admin.listUsers();
    if (error) throw error;

    const found = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (!found) {
      return new Response(
        JSON.stringify({ error: "لم يتم العثور على مريض بهذا البريد الإلكتروني" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check the user is a patient
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", found.id)
      .maybeSingle();

    if (!roleData || roleData.role !== "patient") {
      return new Response(
        JSON.stringify({ error: "هذا المستخدم ليس مريضاً في النظام" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: profile } = await adminClient
      .from("profiles")
      .select("full_name, hemophilia_type, hemophilia_severity, age")
      .eq("user_id", found.id)
      .maybeSingle();

    return new Response(
      JSON.stringify({ user_id: found.id, profile }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

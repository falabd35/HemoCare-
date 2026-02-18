import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function DoctorProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-xl">⇐</button>
        <h1 className="text-lg font-bold text-gray-800">الملف الشخصي</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-5">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl text-gray-500">👤</span>
          </div>
          <div className="text-right flex-1">
            <p className="font-bold text-gray-800 text-base">
              الدكتور/ {profile?.full_name || "—"}
            </p>
            <p className="text-sm text-gray-500">
              التخصص: {profile?.specialty || "—"}
            </p>
            {profile?.license_number && (
              <p className="text-xs text-gray-400 mt-1">
                رقم الترخيص: {profile.license_number}
              </p>
            )}
            {profile?.workplace && (
              <p className="text-xs text-gray-400">مكان العمل: {profile.workplace}</p>
            )}
            {profile?.years_experience && (
              <p className="text-xs text-gray-400">
                سنوات الخبرة: {profile.years_experience}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Logout Button pinned to bottom */}
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto px-4">
        <button
          onClick={handleSignOut}
          className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-base"
        >
          تسجيل الخروج
        </button>
      </div>
    </DoctorLayout>
  );
}

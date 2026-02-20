import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, User } from "lucide-react";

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
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">الملف الشخصي</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4">
        {/* Profile Card */}
        <div className="bg-card rounded-2xl p-5 border border-border flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <User size={24} className="text-primary" />
          </div>
          <div className="text-right flex-1">
            <p className="font-bold text-foreground text-base">
              الدكتور/ {profile?.full_name || "—"}
            </p>
            <p className="text-sm text-muted-foreground">
              التخصص: {profile?.specialty || "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto px-4">
        <button
          onClick={handleSignOut}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-base"
        >
          تسجيل الخروج
        </button>
      </div>
    </DoctorLayout>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, User, Briefcase, Building2, FileText, Clock, Phone, Edit } from "lucide-react";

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

  const titlePrefix = profile?.professional_title || "الدكتور";

  const infoItems = [
    { icon: Briefcase, label: "المسمى المهني", value: profile?.professional_title },
    { icon: Briefcase, label: "التخصص", value: profile?.specialty },
    { icon: Building2, label: "مكان العمل", value: profile?.workplace },
    { icon: FileText, label: "رقم الترخيص", value: profile?.license_number },
    { icon: Clock, label: "سنوات الخبرة", value: profile?.years_experience ? `${profile.years_experience} سنوات` : null },
    { icon: Phone, label: "رقم الهاتف", value: profile?.phone },
  ];

  return (
    <DoctorLayout>
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">الملف الشخصي</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Profile Card */}
        <div className="bg-card rounded-2xl p-5 border border-border flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <User size={24} className="text-primary" />
          </div>
          <div className="text-right flex-1">
            <p className="font-bold text-foreground text-base">
              {titlePrefix}/ {profile?.full_name || "—"}
            </p>
            <p className="text-sm text-muted-foreground">
              {profile?.specialty || "لم يتم تحديد التخصص"}
            </p>
          </div>
        </div>

        {/* Info Cards */}
        <div className="bg-card rounded-2xl border border-border divide-y divide-border">
          {infoItems.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <item.icon size={18} className="text-primary flex-shrink-0" />
              <div className="flex-1 text-right">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-sm font-medium text-foreground">{item.value || "—"}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Edit Button */}
        <button
          onClick={() => navigate("/doctor/profile/edit")}
          className="w-full py-3 bg-card border border-primary text-primary rounded-2xl font-bold text-base flex items-center justify-center gap-2"
        >
          <Edit size={18} />
          تعديل البيانات
        </button>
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

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { useNavigate } from "react-router-dom";
import { Settings, Key, Globe, LogOut, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle()
        .then(({ data }) => setProfile(data));
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <MobileLayout>
      <PageHeader title="الملف الشخصي" showBack={false} />

      <div className="px-4 py-6 space-y-4">
        {/* Avatar & Name */}
        <div className="bg-card rounded-xl p-6 border border-border text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-3">
            <span className="text-3xl">👤</span>
          </div>
          <h2 className="text-lg font-bold">{profile?.full_name || "مستخدم"}</h2>
          {profile?.hemophilia_type && (
            <span className="inline-block mt-2 px-4 py-1 bg-primary text-primary-foreground text-xs rounded-full font-semibold">
              هيموفيليا {profile.hemophilia_type} • {profile.hemophilia_severity || "متوسطة"}
            </span>
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-3">
          <h3 className="text-base font-bold text-center">المعلومات الأساسية</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">العمر</span><span>{profile?.age ? `${profile.age} سنة` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">الوزن</span><span>{profile?.weight ? `${profile.weight} كجم` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">فصيلة الدم</span><span>{profile?.blood_type || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">الطبيب المعالج</span><span>{profile?.assigned_doctor_name || "—"}</span></div>
          </div>
        </div>

        {/* Medical Follow-up */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-3">
          <h3 className="text-base font-bold text-center">متابعة طبية</h3>
          <div className="text-center text-sm text-muted-foreground">
            <Calendar size={18} className="inline ml-1" />
            آخر زيارة للطبيب
          </div>
          <button
            onClick={() => toast.info("قريباً")}
            className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm"
          >
            إضافة زيارة جديدة
          </button>
        </div>

        {/* Settings */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-1">
          <h3 className="text-base font-bold text-center mb-3">إعدادات شخصية</h3>
          <button onClick={() => navigate("/profile/edit")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Settings size={18} className="text-muted-foreground" /> تعديل البيانات الشخصية</span>
          </button>
          <button onClick={() => toast.info("قريباً")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Key size={18} className="text-muted-foreground" /> تغيير كلمة المرور</span>
          </button>
          <button onClick={() => toast.info("قريباً")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Globe size={18} className="text-muted-foreground" /> اللغة</span>
          </button>
          <button onClick={handleSignOut} className="flex items-center justify-between w-full py-3 text-sm text-destructive">
            <ChevronBtn />
            <span className="flex items-center gap-2"><LogOut size={18} /> تسجيل الخروج</span>
          </button>
        </div>
      </div>
    </MobileLayout>
  );
}

function ChevronBtn() {
  return <span className="text-muted-foreground">‹</span>;
}

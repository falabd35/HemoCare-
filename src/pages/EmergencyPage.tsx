import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Phone, MapPin, AlertTriangle, Info, Users, Building2 } from "lucide-react";

export default function EmergencyPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setProfile(data));
    }
  }, [user]);

  const callNumber = (num: string) => {
    if (num) window.open(`tel:${num}`);
  };

  return (
    <MobileLayout showNav={true}>
      <PageHeader title="معلومات الطوارئ" subtitle="تواصل سريع في حالات النزيف الطارئة" />
      <div className="px-4 py-6 space-y-4">
        {/* Patient Info */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">معلومات المريض</h3>
            <Info size={18} className="text-accent" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>{profile?.hemophilia_type ? `نوع ${profile.hemophilia_type}` : "—"}</span><span className="text-muted-foreground">نوع الهيموفيليا</span></div>
            <div className="flex justify-between"><span>{profile?.hemophilia_severity || "—"}</span><span className="text-muted-foreground">شدة المرض</span></div>
          </div>
        </div>

        {/* Doctor */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">الطبيب المعالج</h3>
            <Users size={18} className="text-accent" />
          </div>
          <div className="text-center text-sm mb-3">
            <p className="font-semibold">{profile?.assigned_doctor_name || "لم يتم تحديد"}</p>
            <p className="text-muted-foreground">{profile?.assigned_doctor_specialty || ""}</p>
          </div>
          {profile?.assigned_doctor_phone && (
            <button onClick={() => callNumber(profile.assigned_doctor_phone)}
              className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <Phone size={16} /> اتصال بالدكتور
            </button>
          )}
        </div>

        {/* Family Contact */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">شخص من العائلة</h3>
            <Users size={18} className="text-accent" />
          </div>
          <div className="text-center text-sm mb-3">
            <p className="font-semibold">{profile?.emergency_contact_name || "لم يتم تحديد"} {profile?.emergency_contact_relation ? `(${profile.emergency_contact_relation})` : ""}</p>
          </div>
          {profile?.emergency_contact_phone && (
            <button onClick={() => callNumber(profile.emergency_contact_phone)}
              className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <Phone size={16} /> اتصال بالعائلة
            </button>
          )}
        </div>

        {/* Nearest Hospital */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">أقرب مستشفى</h3>
            <Building2 size={18} className="text-accent" />
          </div>
          <div className="text-center text-sm mb-3">
            <p className="font-semibold">{profile?.nearest_hospital_name || "لم يتم تحديد"}</p>
            <p className="text-muted-foreground">{profile?.nearest_hospital_address || ""}</p>
          </div>
          <div className="space-y-2">
            {profile?.nearest_hospital_phone && (
              <button onClick={() => callNumber(profile.nearest_hospital_phone)}
                className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
                <Phone size={16} /> اتصال بالمستشفى
              </button>
            )}
            <button className="w-full py-3 bg-secondary text-secondary-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <MapPin size={16} /> الحصول على الاتجاهات
            </button>
          </div>
        </div>

        {/* Emergency Call */}
        <button onClick={() => callNumber("123")}
          className="w-full py-4 bg-destructive text-destructive-foreground rounded-xl font-bold text-base flex items-center justify-center gap-2">
          <Phone size={20} /> اتصال طارئ
        </button>
      </div>
    </MobileLayout>
  );
}

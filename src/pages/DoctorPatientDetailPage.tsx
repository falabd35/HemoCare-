import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { ChevronLeft, Phone } from "lucide-react";

export default function DoctorPatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [lastDose, setLastDose] = useState<any>(null);
  const [lastBleeding, setLastBleeding] = useState<any>(null);

  useEffect(() => {
    if (!patientId) return;

    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", patientId)
      .maybeSingle()
      .then(({ data }) => setProfile(data));

    supabase
      .from("doses")
      .select("*")
      .eq("user_id", patientId)
      .order("dose_date", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setLastDose(data));

    supabase
      .from("bleeding_logs")
      .select("*")
      .eq("user_id", patientId)
      .order("bleeding_date", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setLastBleeding(data));
  }, [patientId]);

  const handleCall = () => {
    if (profile?.phone) {
      window.location.href = `tel:${profile.phone}`;
    }
  };

  const infoRows = [
    { label: "العمر", value: profile?.age ? `${profile.age} سنة` : null },
    { label: "نوع الهيموفيليا", value: profile?.hemophilia_type ? `هيموفيليا ${profile.hemophilia_type}` : null },
    { label: "الشدة", value: profile?.hemophilia_severity },
    { label: "فصيلة الدم", value: profile?.blood_type },
  ];

  return (
    <DoctorLayout showNav={true}>
      {/* Header */}
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">
          {profile?.full_name || "ملف المريض"}
        </h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4 pb-28 space-y-3">
        {/* Patient Info */}
        <div className="bg-card rounded-2xl p-5 border border-border">
          <h2 className="text-base font-bold text-foreground text-center mb-4">
            بيانات المريض
          </h2>
          <div className="space-y-3 text-sm">
            {infoRows.map((row) => (
              <div key={row.label} className="flex justify-between">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium text-foreground">{row.value || "—"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Last Dose */}
        <div className="bg-card rounded-2xl p-5 border border-border">
          <h2 className="text-base font-bold text-foreground text-center mb-4">
            آخر جرعة
          </h2>
          {lastDose ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">التاريخ</span>
                <span className="font-medium text-foreground">{lastDose.dose_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">الكمية</span>
                <span className="font-medium text-foreground">{lastDose.quantity} وحدة دولية</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">نوع الفاكتور</span>
                <span className="font-medium text-foreground">{lastDose.factor_type}</span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm text-center">لا توجد جرعات مسجلة</p>
          )}
        </div>

        {/* Last Bleeding */}
        <div className="bg-card rounded-2xl p-5 border border-border">
          <h2 className="text-base font-bold text-foreground text-center mb-4">
            آخر نزيف
          </h2>
          {lastBleeding ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">التاريخ</span>
                <span className="font-medium text-foreground">{lastBleeding.bleeding_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">الموقع</span>
                <span className="font-medium text-foreground">{lastBleeding.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">الشدة</span>
                <span className="font-medium text-foreground">{lastBleeding.severity}</span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm text-center">لا توجد نوبات نزيف مسجلة</p>
          )}
        </div>
      </div>

      {/* Contact Button */}
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto px-4">
        <button
          onClick={handleCall}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-base flex items-center justify-center gap-2"
        >
          <Phone size={18} />
          الاتصال بالمريض
        </button>
      </div>
    </DoctorLayout>
  );
}

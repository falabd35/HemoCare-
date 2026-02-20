import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export default function DoctorActivePatientsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("patient_doctor")
      .select("patient_id, is_active, case_status")
      .eq("doctor_id", user.id)
      .eq("is_active", true)
      .then(async ({ data: assignments }) => {
        if (assignments && assignments.length > 0) {
          const ids = assignments.map((a) => a.patient_id);
          const { data: profiles } = await supabase
            .from("profiles")
            .select("*")
            .in("user_id", ids);
          const enriched = (profiles || []).map((p) => ({
            ...p,
            case_status: assignments.find((a) => a.patient_id === p.user_id)?.case_status || "نشط",
          }));
          setPatients(enriched);
        }
        setLoading(false);
      });
  }, [user]);

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-center relative">
        <h1 className="text-xl font-bold text-foreground">المرضى النشطون</h1>
      </div>

      <div className="px-4 pt-4 pb-24 space-y-3">
        {loading && (
          <p className="text-center text-muted-foreground py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🏥</span>
            </div>
            <p className="text-muted-foreground text-sm">لا يوجد مرضى نشطون حالياً</p>
          </div>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-card rounded-2xl p-5 border border-border">
            <div className="text-right mb-1">
              <p className="font-bold text-foreground text-base">{p.full_name}</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {p.hemophilia_type
                  ? `هيموفيليا ${p.hemophilia_type}`
                  : "نوع غير محدد"}
              </p>
            </div>

            <div className="flex items-center justify-between mt-3">
              <span className="text-xs font-semibold px-4 py-1.5 rounded-full bg-primary text-primary-foreground">
                نشط
              </span>
              <button
                className="text-primary text-sm font-semibold flex items-center gap-0.5"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض البيانات
              </button>
            </div>
          </div>
        ))}
      </div>
    </DoctorLayout>
  );
}

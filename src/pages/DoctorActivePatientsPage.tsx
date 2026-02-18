import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";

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
      <div className="bg-white px-5 py-4 text-center border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-800">المرضى النشطون</h1>
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading && (
          <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <p className="text-center text-gray-400 py-8">لا يوجد مرضى نشطون</p>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <span
                className="text-primary text-sm font-medium cursor-pointer"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض البيانات
              </span>
              <div className="text-right">
                <p className="font-bold text-gray-800">{p.full_name}</p>
                <p className="text-sm text-gray-500">
                  {p.hemophilia_type
                    ? `هيموفيليا ${p.hemophilia_type}`
                    : "—"}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <span className="inline-block px-3 py-1 bg-primary text-white text-xs rounded-full font-semibold">
                نشط
              </span>
            </div>
          </div>
        ))}
      </div>
    </DoctorLayout>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

export default function DoctorPatientsList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("patient_doctor")
      .select("patient_id, is_active")
      .eq("doctor_id", user.id)
      .then(async ({ data: assignments }) => {
        if (assignments && assignments.length > 0) {
          const ids = assignments.map((a) => a.patient_id);
          const { data: profiles } = await supabase
            .from("profiles")
            .select("*")
            .in("user_id", ids);
          const enriched = (profiles || []).map((p) => ({
            ...p,
            is_active: assignments.find((a) => a.patient_id === p.user_id)?.is_active,
          }));
          setPatients(enriched);
        }
        setLoading(false);
      });
  }, [user]);

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-xl">⇐</button>
        <h1 className="text-lg font-bold text-gray-800">المرضى</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading && (
          <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <p className="text-center text-gray-400 py-8">لا يوجد مرضى مسجلون</p>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-primary text-sm font-medium cursor-pointer" onClick={() => navigate(`/doctor/patient/${p.user_id}`)}>
                عرض الملف
              </span>
              <div className="text-right">
                <p className="font-bold text-gray-800">{p.full_name}</p>
                <p className="text-sm text-gray-500">
                  نوع الهيموفيليا: {p.hemophilia_type || "—"}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-sm text-gray-600">
                {p.hemophilia_severity || "مستقر"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/doctor/patients/add")}
        className="fixed bottom-24 left-5 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg text-white z-40"
      >
        <Plus size={22} />
      </button>
    </DoctorLayout>
  );
}

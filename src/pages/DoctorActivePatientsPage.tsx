import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

const statusStyle: Record<string, string> = {
  حرج: "bg-red-100 text-red-600",
  متابعة: "bg-yellow-100 text-yellow-700",
  نشط: "bg-blue-100 text-primary",
  مستقر: "bg-green-50 text-green-700",
};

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
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-800">المرضى النشطون</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-4 space-y-3 pb-24">
        {loading && (
          <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🏥</span>
            </div>
            <p className="text-gray-400 text-sm">لا يوجد مرضى نشطون حالياً</p>
          </div>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-3">
              <button
                className="text-primary text-sm font-medium flex items-center gap-1"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض البيانات
                <ChevronLeft size={14} />
              </button>
              <div className="text-right">
                <p className="font-bold text-gray-800 text-base">{p.full_name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {p.hemophilia_type
                    ? `هيموفيليا ${p.hemophilia_type}`
                    : "نوع غير محدد"}
                  {p.hemophilia_severity ? ` • ${p.hemophilia_severity}` : ""}
                </p>
                {p.age && (
                  <p className="text-xs text-gray-400">العمر: {p.age} سنة</p>
                )}
              </div>
            </div>

            {/* Status badge */}
            <div className="flex justify-start pt-3 border-t border-gray-50">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  statusStyle[p.case_status] || statusStyle["نشط"]
                }`}
              >
                {p.case_status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </DoctorLayout>
  );
}

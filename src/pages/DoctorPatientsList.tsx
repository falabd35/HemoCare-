import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronLeft } from "lucide-react";

const STATUS_OPTIONS = ["مستقر", "متابعة", "حرج", "نشط"];

const statusStyle: Record<string, string> = {
  حرج: "bg-red-100 text-red-600",
  متابعة: "bg-yellow-100 text-yellow-700",
  نشط: "bg-blue-100 text-primary",
  مستقر: "bg-green-50 text-green-700",
};

export default function DoctorPatientsList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    if (!user) return;
    const { data: assignments } = await supabase
      .from("patient_doctor")
      .select("patient_id, is_active, case_status, id, status")
      .eq("doctor_id", user.id)
      .eq("status", "accepted");

    if (assignments && assignments.length > 0) {
      const ids = assignments.map((a) => a.patient_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", ids);
      const enriched = (profiles || []).map((p) => ({
        ...p,
        assignment_id: assignments.find((a) => a.patient_id === p.user_id)?.id,
        case_status: assignments.find((a) => a.patient_id === p.user_id)?.case_status || "مستقر",
        is_active: assignments.find((a) => a.patient_id === p.user_id)?.is_active,
      }));
      setPatients(enriched);
    } else {
      setPatients([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients();
  }, [user]);

  const updateStatus = async (assignmentId: string, newStatus: string) => {
    await supabase
      .from("patient_doctor")
      .update({ case_status: newStatus })
      .eq("id", assignmentId);
    setPatients((prev) =>
      prev.map((p) =>
        p.assignment_id === assignmentId ? { ...p, case_status: newStatus } : p
      )
    );
  };

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-800">المرضى</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-4 space-y-3 pb-28">
        {loading && (
          <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">👥</span>
            </div>
            <p className="text-gray-400 mb-4 text-sm">لا يوجد مرضى مسجلون</p>
            <button
              onClick={() => navigate("/doctor/patients/add")}
              className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-semibold"
            >
              إضافة مريض
            </button>
          </div>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            {/* Top row: name + view */}
            <div className="flex items-start justify-between mb-3">
              <button
                className="text-primary text-sm font-medium flex items-center gap-1"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض الملف
                <ChevronLeft size={14} />
              </button>
              <div className="text-right">
                <p className="font-bold text-gray-800 text-base">{p.full_name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {p.hemophilia_type ? `هيموفيليا ${p.hemophilia_type}` : "نوع غير محدد"}
                  {p.hemophilia_severity ? ` • ${p.hemophilia_severity}` : ""}
                </p>
                {p.age && (
                  <p className="text-xs text-gray-400">العمر: {p.age} سنة</p>
                )}
              </div>
            </div>

            {/* Status row */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
              <select
                value={p.case_status}
                onChange={(e) => updateStatus(p.assignment_id, e.target.value)}
                className="text-xs text-gray-600 border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-primary"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">حالة الحالة:</span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    statusStyle[p.case_status] || statusStyle["مستقر"]
                  }`}
                >
                  {p.case_status}
                </span>
              </div>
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

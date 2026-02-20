import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronLeft } from "lucide-react";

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

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">المرضى</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4 pb-28 space-y-3">
        {loading && (
          <p className="text-center text-muted-foreground py-8">جاري التحميل...</p>
        )}
        {!loading && patients.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">👥</span>
            </div>
            <p className="text-muted-foreground mb-4 text-sm">لا يوجد مرضى مسجلون</p>
            <button
              onClick={() => navigate("/doctor/patients/add")}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold"
            >
              إضافة مريض
            </button>
          </div>
        )}
        {patients.map((p) => (
          <div key={p.id} className="bg-card rounded-2xl p-5 border border-border">
            <div className="text-right mb-1">
              <p className="font-bold text-foreground text-base">{p.full_name}</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {p.hemophilia_type ? `${p.hemophilia_type} :نوع الهيموفيليا` : "نوع غير محدد"}
              </p>
            </div>

            <div className="flex items-center justify-between mt-3">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  statusStyle[p.case_status] || statusStyle["مستقر"]
                }`}
              >
                {p.case_status}
              </span>
              <button
                className="text-primary text-sm font-semibold"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض الملف
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/doctor/patients/add")}
        className="fixed bottom-24 left-5 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg text-primary-foreground z-40"
      >
        <Plus size={24} />
      </button>
    </DoctorLayout>
  );
}

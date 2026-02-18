import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

export default function DoctorAppointmentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("appointments")
      .select("*")
      .eq("doctor_id", user.id)
      .order("appointment_date", { ascending: true })
      .then(async ({ data }) => {
        if (data && data.length > 0) {
          // Fetch patient names
          const patientIds = [...new Set(data.map((a) => a.patient_id))];
          const { data: profiles } = await supabase
            .from("profiles")
            .select("user_id, full_name")
            .in("user_id", patientIds);

          const enriched = data.map((a) => ({
            ...a,
            patient_name:
              profiles?.find((p) => p.user_id === a.patient_id)?.full_name || "—",
          }));
          setAppointments(enriched);
        } else {
          setAppointments([]);
        }
        setLoading(false);
      });
  }, [user]);

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-xl">⇐</button>
        <h1 className="text-lg font-bold text-gray-800">المواعيد</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading && (
          <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
        )}
        {!loading && appointments.length === 0 && (
          <p className="text-center text-gray-400 py-8">لا توجد مواعيد</p>
        )}
        {appointments.map((a) => (
          <div
            key={a.id}
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
          >
            <div className="text-right">
              <p className="font-bold text-gray-800">{a.patient_name}</p>
              <p className="text-sm text-gray-500 mt-1">
                تاريخ الموعد: {a.appointment_date}
              </p>
              <p className="text-sm text-gray-500">الحالة: {a.status}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/doctor/appointments/add")}
        className="fixed bottom-24 left-5 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg text-white z-40"
      >
        <Plus size={22} />
      </button>
    </DoctorLayout>
  );
}

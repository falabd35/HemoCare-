import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronLeft } from "lucide-react";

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
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">المواعيد</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4 pb-28 space-y-3">
        {loading && (
          <p className="text-center text-muted-foreground py-8">جاري التحميل...</p>
        )}
        {!loading && appointments.length === 0 && (
          <p className="text-center text-muted-foreground py-8">لا توجد مواعيد</p>
        )}
        {appointments.map((a) => (
          <div
            key={a.id}
            className="bg-card rounded-2xl p-5 border border-border"
          >
            <div className="text-center space-y-1">
              <p className="font-bold text-foreground text-base">{a.patient_name}</p>
              <p className="text-sm text-muted-foreground">
                تاريخ الموعد: {a.appointment_date}
              </p>
              <p className="text-sm text-muted-foreground">الحالة: {a.status}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/doctor/appointments/add")}
        className="fixed bottom-24 left-5 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg text-primary-foreground z-40"
      >
        <Plus size={24} />
      </button>
    </DoctorLayout>
  );
}

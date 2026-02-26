import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus, CalendarCheck, Clock } from "lucide-react";

const statusStyle: Record<string, string> = {
  قادمة: "bg-primary/10 text-primary",
  مؤكد: "bg-green-50 text-green-700",
  ملغي: "bg-destructive/10 text-destructive",
};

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
      <div className="bg-card px-5 pt-6 pb-4">
        <h1 className="text-xl font-bold text-foreground text-center">المواعيد</h1>
      </div>

      <div className="px-4 pt-4 pb-28 space-y-3">
        {loading && (
          <p className="text-center text-muted-foreground py-8">جاري التحميل...</p>
        )}
        {!loading && appointments.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <CalendarCheck size={28} className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm mb-4">لا توجد مواعيد</p>
            <button
              onClick={() => navigate("/doctor/appointments/add")}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold"
            >
              إضافة موعد
            </button>
          </div>
        )}
        {appointments.map((a) => (
          <div
            key={a.id}
            className="bg-card rounded-2xl p-5 border border-border space-y-3"
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  statusStyle[a.status] || statusStyle["قادمة"]
                }`}
              >
                {a.status}
              </span>
              <p className="font-bold text-foreground text-base">{a.patient_name}</p>
            </div>
            <div className="flex items-center justify-end gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <span>{a.appointment_date}</span>
                <CalendarCheck size={14} />
              </div>
              {a.appointment_time && (
                <div className="flex items-center gap-1">
                  <span>{a.appointment_time}</span>
                  <Clock size={14} />
                </div>
              )}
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

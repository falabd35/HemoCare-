import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Calendar, Clock, ChevronLeft } from "lucide-react";

export default function DoctorAddAppointmentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!user) return;
    supabase
      .from("patient_doctor")
      .select("patient_id")
      .eq("doctor_id", user.id)
      .eq("status", "accepted")
      .then(async ({ data: assignments }) => {
        if (assignments && assignments.length > 0) {
          const ids = assignments.map((a) => a.patient_id);
          const { data: profiles } = await supabase
            .from("profiles")
            .select("user_id, full_name")
            .in("user_id", ids);
          setPatients(profiles || []);
        }
      });
  }, [user]);

  const handleSave = async () => {
    if (!user || !patientId || !date) {
      toast.error("يرجى اختيار المريض والتاريخ");
      return;
    }

    if (date < today) {
      toast.error("لا يمكن اختيار تاريخ في الماضي");
      return;
    }

    // Check duplicate time slot
    if (time) {
      const { data: existing } = await supabase
        .from("appointments")
        .select("id")
        .eq("doctor_id", user.id)
        .eq("appointment_date", date)
        .eq("appointment_time", time)
        .maybeSingle();

      if (existing) {
        toast.error("يوجد موعد بالفعل في هذا الوقت");
        return;
      }
    }

    setSaving(true);
    const { error } = await supabase.from("appointments").insert({
      doctor_id: user.id,
      patient_id: patientId,
      appointment_date: date,
      appointment_time: time || null,
      status: "قادمة",
    });
    setSaving(false);
    if (error) {
      toast.error("خطأ في حفظ الموعد");
    } else {
      toast.success("تم حفظ الموعد");
      navigate("/doctor/appointments");
    }
  };

  return (
    <DoctorLayout showNav={false}>
      {/* Header */}
      <div className="bg-card px-5 py-4 flex items-center justify-between border-b border-border">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-foreground">إضافة موعد جديد</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-5">
        <div className="bg-card rounded-2xl p-5 border border-border space-y-5">
          {/* Patient */}
          <div>
            <label className="block text-sm font-semibold text-foreground text-right mb-2">
              اسم المريض
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-xl text-right bg-card text-foreground appearance-none focus:outline-none focus:border-primary text-sm"
            >
              <option value="">اختر المريض</option>
              {patients.map((p) => (
                <option key={p.user_id} value={p.user_id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-semibold text-foreground text-right mb-2">
              تاريخ الموعد
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-xl text-right bg-card text-foreground focus:outline-none focus:border-primary text-sm"
              />
              <Calendar size={18} className="absolute left-3 top-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-semibold text-foreground text-right mb-2">
              وقت الموعد
            </label>
            <div className="relative">
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-xl text-right bg-card text-foreground focus:outline-none focus:border-primary text-sm"
              />
              <Clock size={18} className="absolute left-3 top-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-6 pt-3 bg-background">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-base disabled:opacity-60"
        >
          {saving ? "جاري الحفظ..." : "حفظ الموعد"}
        </button>
      </div>
    </DoctorLayout>
  );
}

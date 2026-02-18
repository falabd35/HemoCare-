import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Calendar, Clock } from "lucide-react";

export default function DoctorAddAppointmentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("patient_doctor")
      .select("patient_id")
      .eq("doctor_id", user.id)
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
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-xl">⇐</button>
        <h1 className="text-lg font-bold text-gray-800">إضافة موعد جديد</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-5">
          {/* Patient */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 text-right mb-2">
              اسم المريض
            </label>
            <div className="relative">
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-right bg-white text-gray-700 appearance-none focus:outline-none focus:border-primary"
              >
                <option value="">اختر المريض</option>
                {patients.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
              <span className="absolute left-3 top-3.5 text-gray-400">‹</span>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 text-right mb-2">
              تاريخ الموعد
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="اختر التاريخ"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-right bg-white text-gray-700 focus:outline-none focus:border-primary"
              />
              <Calendar size={18} className="absolute left-3 top-3.5 text-gray-400" />
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 text-right mb-2">
              وقت الموعد
            </label>
            <div className="relative">
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="اختر الوقت"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-right bg-white text-gray-700 focus:outline-none focus:border-primary"
              />
              <Clock size={18} className="absolute left-3 top-3.5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-6 pt-3 bg-[#F7F9FC]">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-base disabled:opacity-60"
        >
          {saving ? "جاري الحفظ..." : "حفظ الموعد"}
        </button>
      </div>
    </DoctorLayout>
  );
}

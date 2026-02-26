import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { Users, CalendarCheck, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctorName, setDoctorName] = useState("");
  const [patientCount, setPatientCount] = useState(0);
  const [todayAppointments, setTodayAppointments] = useState(0);
  const [activeCases, setActiveCases] = useState(0);

  useEffect(() => {
    if (!user) return;

    supabase
      .from("profiles")
      .select("full_name, professional_title")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          const title = data.professional_title || "دكتور";
          setDoctorName(`${title}/ ${data.full_name}`);
        }
      });

    supabase
      .from("patient_doctor")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("status", "accepted")
      .then(({ count }) => setPatientCount(count || 0));

    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("appointments")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("appointment_date", today)
      .then(({ count }) => setTodayAppointments(count || 0));

    supabase
      .from("patient_doctor")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("is_active", true)
      .eq("case_status", "نشط")
      .then(({ count }) => setActiveCases(count || 0));
  }, [user]);

  const stats = [
    {
      label: "إجمالي المرضى",
      value: patientCount,
      icon: <Users size={24} className="text-primary" />,
      path: "/doctor/patients",
    },
    {
      label: "مواعيد اليوم",
      value: todayAppointments,
      icon: <CalendarCheck size={24} className="text-primary" />,
      path: "/doctor/appointments",
    },
    {
      label: "الحالات النشطة",
      value: activeCases,
      icon: <Activity size={24} className="text-primary" />,
      path: "/doctor/patients/active",
    },
  ];

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-card px-5 pt-6 pb-4" dir="rtl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="text-primary text-lg">🩺</span>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">مرحبًا</p>
            <h1 className="text-lg font-bold text-foreground">
              {doctorName || "جاري التحميل..."}
            </h1>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-4 pt-4 pb-6 space-y-3" dir="rtl">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.path)}
            className="w-full bg-card rounded-2xl p-5 flex flex-row-reverse items-center justify-between border border-border hover:shadow-sm transition-shadow"
          >
            <div>
              <p className="text-base font-semibold text-foreground text-right">{stat.label}</p>
              <p className="text-2xl font-bold text-foreground text-right">{stat.value}</p>
            </div>
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
              {stat.icon}
            </div>
          </button>
        ))}
      </div>
    </DoctorLayout>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { Users, CalendarCheck, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patientCount, setPatientCount] = useState(0);
  const [todayAppointments, setTodayAppointments] = useState(0);
  const [activeCases, setActiveCases] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Count assigned patients
    supabase
      .from("patient_doctor")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("is_active", true)
      .then(({ count }) => setPatientCount(count || 0));

    // Count today's appointments
    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("appointments")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("appointment_date", today)
      .then(({ count }) => setTodayAppointments(count || 0));

    // Count active cases (appointments with status قادمة)
    supabase
      .from("appointments")
      .select("id", { count: "exact" })
      .eq("doctor_id", user.id)
      .eq("status", "قادمة")
      .then(({ count }) => setActiveCases(count || 0));
  }, [user]);

  const stats = [
    {
      label: "المرضى",
      value: patientCount,
      icon: <Users size={28} className="text-primary" />,
      path: "/doctor/patients",
    },
    {
      label: "مواعيد اليوم",
      value: todayAppointments,
      icon: <CalendarCheck size={28} className="text-primary" />,
      path: "/doctor/appointments",
    },
    {
      label: "الحالات النشطة",
      value: activeCases,
      icon: <Activity size={28} className="text-primary" />,
      path: "/doctor/patients/active",
    },
  ];

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-white text-lg">❤️</span>
        </div>
        <h1 className="text-lg font-bold text-gray-800">مرحبًا دكتور</h1>
      </div>

      {/* Stats */}
      <div className="px-4 py-5 space-y-3">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.path)}
            className="w-full bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              {stat.icon}
            </div>
            <div className="text-right">
              <p className="text-base font-semibold text-gray-700">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </button>
        ))}
      </div>
    </DoctorLayout>
  );
}

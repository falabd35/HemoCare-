import { Home, Users, CalendarCheck, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const tabs = [
  { path: "/doctor/profile", label: "الملف", icon: User },
  { path: "/doctor/appointments", label: "المواعيد", icon: CalendarCheck },
  { path: "/doctor/patients", label: "المرضى", icon: Users },
  { path: "/", label: "الرئيسية", icon: Home },
];

export default function DoctorBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border z-50">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const isActive =
            location.pathname === tab.path ||
            (tab.path === "/doctor/patients" && location.pathname.startsWith("/doctor/patient")) ||
            (tab.path === "/doctor/appointments" && location.pathname.startsWith("/doctor/appointments"));
          const Icon = tab.icon;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon size={22} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

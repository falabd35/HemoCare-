import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import MobileLayout from "@/components/layout/MobileLayout";
import BiosignalChart from "@/components/BiosignalChart";
import { Syringe, Droplets, Activity, Stethoscope, MessageCircle, Building2, AlertTriangle, BookOpen, Watch } from "lucide-react";

const features = [
  { icon: Syringe, label: "تسجيل الجرعات", path: "/doses/add", color: "text-accent" },
  { icon: Droplets, label: "تسجيل النزيف", path: "/bleeding/add", color: "text-destructive" },
  { icon: Activity, label: "الأعراض اليومية", path: "/symptoms/add", color: "text-accent" },
  { icon: Stethoscope, label: "النشاط البدني", path: "/activity/add", color: "text-accent" },
  { icon: Watch, label: "الأجهزة القابلة للارتداء", path: "/wearable", color: "text-accent" },
  { icon: AlertTriangle, label: "معلومات الطوارئ", path: "/emergency", color: "text-destructive" },
  { icon: BookOpen, label: "معلومات الفاكتور", path: "/factor-info", color: "text-accent" },
  { icon: Building2, label: "المستشفيات", path: "/hospitals", color: "text-accent" },
  { icon: MessageCircle, label: "المساعد الذكي", path: "/chatbot", color: "text-accent" },
];

export default function PatientHome() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <MobileLayout>
      <div className="bg-primary text-primary-foreground px-4 py-8 text-center">
        <h1 className="text-xl font-bold">مرحباً بك 👋</h1>
        <p className="text-sm opacity-80 mt-1">تابع صحتك بسهولة</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <BiosignalChart />
        <div className="grid grid-cols-2 gap-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.path}
                onClick={() => navigate(f.path)}
                className="bg-card rounded-xl p-5 flex flex-col items-center gap-3 border border-border hover:shadow-md transition-shadow animate-slide-up"
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Icon size={24} className={f.color} />
                </div>
                <span className="text-sm font-semibold text-foreground">{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}

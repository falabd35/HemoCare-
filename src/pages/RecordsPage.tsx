import { useNavigate } from "react-router-dom";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Thermometer, Syringe, Droplets, Activity, ChevronLeft } from "lucide-react";

const records = [
  { icon: Syringe, label: "سجل الجرعات", path: "/doses" },
  { icon: Thermometer, label: "سجل الأعراض اليومية", path: "/symptoms" },
  { icon: Droplets, label: "سجل النزيف", path: "/bleeding" },
  { icon: Activity, label: "سجل النشاط البدني", path: "/activity" },
];

export default function RecordsPage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <PageHeader title="سجلاتي الطبية" subtitle="تصفّح جميع سجلاتك الصحية بسهولة" />
      <div className="px-4 py-6">
        <div className="grid grid-cols-2 gap-4">
          {records.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.path}
                onClick={() => navigate(r.path)}
                className="bg-card rounded-xl p-6 flex flex-col items-center gap-3 border border-border hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Icon size={24} className="text-accent" />
                </div>
                <span className="text-sm font-semibold text-foreground text-center">{r.label}</span>
                <ChevronLeft size={16} className="text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}

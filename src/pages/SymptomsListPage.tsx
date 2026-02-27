import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { useNavigate } from "react-router-dom";
import { Plus, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function SymptomsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [symptoms, setSymptoms] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("symptoms").select("*").eq("user_id", user.id)
        .order("log_date", { ascending: false })
        .then(({ data }) => setSymptoms(data || []));
    }
  }, [user]);

  const getSeverityLabel = (s: number) => {
    if (s >= 7) return "حاد";
    if (s >= 4) return "متوسط";
    return "خفيف";
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="سجل الأعراض اليومية" />
      <div className="px-4 py-4 space-y-3">
        {symptoms.length === 0 && (
          <p className="text-center text-muted-foreground py-8">لا توجد أعراض مسجلة</p>
        )}
        {symptoms.map((s) => (
          <div key={s.id} className="bg-card rounded-xl p-4 border border-border">
            <div className="flex justify-between items-start mb-2">
              <SeverityBadge severity={getSeverityLabel(s.severity)} />
              <span className="text-sm text-muted-foreground">{s.log_date}</span>
            </div>
            {s.pain_location && (
              <div className="flex items-center gap-1 justify-end mb-1">
                <span className="text-sm font-semibold">{s.pain_location}</span>
                <MapPin size={14} className="text-accent" />
              </div>
            )}
            {s.notes && <p className="text-sm text-muted-foreground mt-2">{s.notes}</p>}
          </div>
        ))}
      </div>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
        onClick={() => navigate("/symptoms/add")}
        className="absolute bottom-6 left-4 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[0_4px_14px_hsl(var(--primary)/0.4)] flex items-center justify-center active:scale-95 transition-transform"
        aria-label="إضافة عرض"
      >
        <Plus size={24} />
      </motion.button>
    </MobileLayout>
  );
}

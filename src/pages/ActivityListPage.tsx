import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { useNavigate } from "react-router-dom";
import { Footprints, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function ActivityListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("activities").select("*").eq("user_id", user.id)
        .order("activity_date", { ascending: false })
        .then(({ data }) => setActivities(data || []));
    }
  }, [user]);

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="سجل النشاط البدني" />
      <div className="px-4 py-4 space-y-3">
        {activities.length === 0 && (
          <p className="text-center text-muted-foreground py-8">لا توجد أنشطة مسجلة</p>
        )}
        {activities.map((a, index) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.08 }}
            className="bg-card rounded-xl p-4 border border-border flex items-center gap-3"
          >
            <Footprints size={24} className="text-accent" />
            <div className="flex-1 text-right">
              <span className="text-sm font-semibold">{a.activity_type}</span>
              <span className="text-xs text-muted-foreground block">{a.duration} دقيقة</span>
            </div>
            <div className="text-start">
              <SeverityBadge severity={a.intensity} />
              <span className="text-xs text-muted-foreground block mt-1">{a.activity_date}</span>
            </div>
          </motion.div>
        ))}
      </div>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
        onClick={() => navigate("/activity/add")}
        className="absolute bottom-6 left-4 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[0_4px_14px_hsl(var(--primary)/0.4)] flex items-center justify-center active:scale-95 transition-transform"
        aria-label="إضافة نشاط جديد"
      >
        <Plus size={24} />
      </motion.button>
    </MobileLayout>
  );
}

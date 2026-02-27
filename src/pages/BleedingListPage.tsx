import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function BleedingListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("bleeding_logs").select("*").eq("user_id", user.id)
        .order("bleeding_date", { ascending: false })
        .then(({ data }) => setLogs(data || []));
    }
  }, [user]);

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="سجل النزيف" />
      <div className="px-4 py-4 space-y-3">
        {logs.length === 0 && (
          <p className="text-center text-muted-foreground py-8">لا توجد سجلات نزيف</p>
        )}
        {logs.map((l) => (
          <div key={l.id} className="bg-card rounded-xl p-4 border border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">التاريخ:</span>
              <span className="font-bold">{l.bleeding_date}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">نوع النزيف:</span>
              <span>{l.bleeding_type}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">المكان:</span>
              <span>{l.location}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">الشدة:</span>
              <SeverityBadge severity={l.severity === "شديد" ? "شديدة" : l.severity === "متوسط" ? "متوسطة" : l.severity} />
            </div>
          </div>
        ))}
      </div>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
        onClick={() => navigate("/bleeding/add")}
        className="absolute bottom-6 left-4 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[0_4px_14px_hsl(var(--primary)/0.4)] flex items-center justify-center active:scale-95 transition-transform"
        aria-label="إضافة نزيف"
      >
        <Plus size={24} />
      </motion.button>
    </MobileLayout>
  );
}

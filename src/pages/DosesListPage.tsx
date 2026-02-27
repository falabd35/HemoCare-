import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function DosesListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doses, setDoses] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("doses").select("*").eq("user_id", user.id)
        .order("dose_date", { ascending: false })
        .then(({ data }) => setDoses(data || []));
    }
  }, [user]);

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="سجل الجرعات" />
      <div className="px-4 py-4 space-y-3">
        {doses.length === 0 && (
          <p className="text-center text-muted-foreground py-8">لا توجد جرعات مسجلة</p>
        )}
        {doses.map((d) => (
          <div key={d.id} className="bg-card rounded-xl p-4 border border-border">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">{d.dose_date}</span>
              <span className="font-semibold">{d.factor_type}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              الكمية: {d.quantity} IU
            </div>
            {d.notes && <p className="text-xs text-muted-foreground mt-1">{d.notes}</p>}
          </div>
        ))}
      </div>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
        onClick={() => navigate("/doses/add")}
        className="absolute bottom-6 left-4 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[0_4px_14px_hsl(var(--primary)/0.4)] flex items-center justify-center active:scale-95 transition-transform"
        aria-label="إضافة جرعة"
      >
        <Plus size={24} />
      </motion.button>
    </MobileLayout>
  );
}

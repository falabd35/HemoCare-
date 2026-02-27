import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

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
      <button onClick={() => navigate("/bleeding/add")}
        className="fixed bottom-24 left-4 right-4 max-w-md mx-auto py-3 bg-accent text-accent-foreground rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
        <Plus size={18} /> اضافة نزيف
      </button>
    </MobileLayout>
  );
}

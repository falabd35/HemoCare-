import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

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
      <button onClick={() => navigate("/doses/add")}
        className="fixed bottom-24 left-4 right-4 max-w-md mx-auto py-3 bg-accent text-accent-foreground rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
        <Plus size={18} /> إضافة جرعة
      </button>
    </MobileLayout>
  );
}

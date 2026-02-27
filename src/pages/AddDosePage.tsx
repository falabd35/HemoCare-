import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function AddDosePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    factor_type: "",
    quantity: "",
    dose_date: new Date().toISOString().split("T")[0],
    dose_hour: "13",
    dose_minute: "14",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!user || !form.factor_type || !form.quantity) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("doses").insert({
      user_id: user.id,
      factor_type: form.factor_type,
      quantity: parseFloat(form.quantity),
      dose_date: form.dose_date,
      dose_time: `${form.dose_hour}:${form.dose_minute}:00`,
      notes: form.notes || null,
    });
    setLoading(false);
    if (error) toast.error("حدث خطأ في الحفظ");
    else { toast.success("تم حفظ الجرعة"); navigate("/doses"); }
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="إضافة الجرعة القادمة" />
      <div className="px-4 py-6 space-y-4">
        <div className="bg-card rounded-xl p-5 border border-border space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-right">نوع الفاكتور</label>
            <input
              value={form.factor_type}
              onChange={(e) => setForm({ ...form, factor_type: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm"
              placeholder="اختر نوع الفاكتور"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">كمية الجرعة</label>
            <input
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm"
              placeholder="(IU) كمية الجرعة"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">تاريخ الجرعة</label>
            <input
              type="date"
              value={form.dose_date}
              onChange={(e) => setForm({ ...form, dose_date: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">وقت الجرعة</label>
            <div className="flex gap-3">
              <input type="number" min="0" max="23" value={form.dose_hour}
                onChange={(e) => setForm({ ...form, dose_hour: e.target.value })}
                className="flex-1 px-4 py-3 rounded-lg border border-border bg-background text-sm text-center" />
              <input type="number" min="0" max="59" value={form.dose_minute}
                onChange={(e) => setForm({ ...form, dose_minute: e.target.value })}
                className="flex-1 px-4 py-3 rounded-lg border border-border bg-background text-sm text-center" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">ملاحظات (اختياري)</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm resize-none h-20"
              placeholder="ملاحظات إضافية (اختياري)"
            />
          </div>
        </div>

        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50">
          {loading ? "جاري الحفظ..." : "حفظ الجرعة"}
        </button>
      </div>
    </MobileLayout>
  );
}

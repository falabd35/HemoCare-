import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const bleedingTypes = ["خارجي", "داخلي"];
const locations = ["الركبة", "الكاحل", "الكوع", "الكتف", "الفخذ", "البطن", "الذراع", "الصدر", "أخرى"];
const severities = ["خفيف", "متوسط", "شديد"];

export default function AddBleedingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    bleeding_type: "",
    location: "",
    severity: "خفيف",
    bleeding_date: new Date().toISOString().split("T")[0],
    bleeding_time: "13:24",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!user || !form.bleeding_type || !form.location) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("bleeding_logs").insert({
      user_id: user.id,
      bleeding_type: form.bleeding_type,
      location: form.location,
      severity: form.severity,
      bleeding_date: form.bleeding_date,
      bleeding_time: form.bleeding_time + ":00",
      notes: form.notes || null,
    });
    setLoading(false);
    if (error) toast.error("حدث خطأ");
    else { toast.success("تم حفظ النزيف"); navigate("/bleeding"); }
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="إضافة نزيف جديد" />
      <div className="px-4 py-6 space-y-4">
        <div className="bg-card rounded-xl p-5 border border-border space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-right">نوع النزيف</label>
            <select value={form.bleeding_type} onChange={(e) => setForm({ ...form, bleeding_type: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm">
              <option value="">اختر نوع النزيف</option>
              {bleedingTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">مكان النزيف</label>
            <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm">
              <option value="">حدد مكان النزيف</option>
              {locations.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">شدة النزيف</label>
            <div className="flex gap-2">
              {severities.map(s => (
                <button key={s} type="button" onClick={() => setForm({ ...form, severity: s })}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${
                    form.severity === s ? "border-accent bg-accent text-accent-foreground" : "border-border text-muted-foreground"
                  }`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">تاريخ النزيف</label>
            <input type="date" value={form.bleeding_date}
              onChange={(e) => setForm({ ...form, bleeding_date: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">وقت النزيف</label>
            <input type="time" value={form.bleeding_time}
              onChange={(e) => setForm({ ...form, bleeding_time: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-right">ملاحظات إضافية (اختياري)</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm resize-none h-20"
              placeholder="اكتب ملاحظاتك هنا ..." />
          </div>
        </div>
        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50">
          {loading ? "جاري الحفظ..." : "حفظ النزيف"}
        </button>
      </div>
    </MobileLayout>
  );
}

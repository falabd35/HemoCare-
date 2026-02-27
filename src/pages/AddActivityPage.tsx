import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Footprints, Waves, Smile } from "lucide-react";

const activityTypes = ["مشي", "سباحة", "جري", "تمارين خفيفة", "أخرى"];
const intensities = ["خفيف", "متوسط", "عالي"];

const activityIcons: Record<string, any> = {
  "مشي": Footprints,
  "سباحة": Waves,
  "جري": Smile,
};

export default function AddActivityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    activity_type: "مشي",
    duration: "30",
    intensity: "متوسط",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [pastActivities, setPastActivities] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("activities").select("*").eq("user_id", user.id)
        .order("activity_date", { ascending: false }).limit(5)
        .then(({ data }) => setPastActivities(data || []));
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("activities").insert({
      user_id: user.id,
      activity_type: form.activity_type,
      duration: parseInt(form.duration),
      intensity: form.intensity,
      notes: form.notes || null,
      activity_date: new Date().toISOString().split("T")[0],
    });
    setLoading(false);
    if (error) toast.error("حدث خطأ");
    else { toast.success("تم حفظ النشاط"); navigate("/activity"); }
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="النشاط البدني" subtitle="قم بتسجيل نوع التمارين التي مارستها اليوم" />
      <div className="px-4 py-6 space-y-4">
        <div className="bg-card rounded-xl p-5 border border-border space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1 text-center">نوع الرياضة</label>
            <select value={form.activity_type} onChange={(e) => setForm({ ...form, activity_type: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm">
              {activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-center">المدة (بالدقائق)</label>
            <input type="number" value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm"
              placeholder="مثال: 30 دقيقة" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-center">شدة النشاط</label>
            <div className="flex gap-2 justify-center">
              {intensities.map(i => (
                <button key={i} type="button" onClick={() => setForm({ ...form, intensity: i })}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${
                    form.intensity === i ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                  }`}>{i}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-center">ملاحظات (اختياري)</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-secondary text-sm resize-none h-20"
              placeholder="أضف أي ملاحظات حول نشاطك (مثل المزاج، الصعوبة، إلخ)." />
          </div>
        </div>

        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50">
          {loading ? "جاري الحفظ..." : "حفظ النشاط"}
        </button>

        {pastActivities.length > 0 && (
          <>
            <h3 className="text-base font-bold text-center mt-4">سجل النشاط السابق</h3>
            {pastActivities.map((a) => {
              const Icon = activityIcons[a.activity_type] || Footprints;
              return (
                <div key={a.id} className="bg-card rounded-xl p-4 border border-border flex items-center gap-3">
                  <Icon size={24} className="text-accent" />
                  <div className="flex-1 text-right">
                    <span className="text-sm font-semibold">{a.activity_type}</span>
                    <span className="text-xs text-muted-foreground block">{a.duration} دقيقة</span>
                  </div>
                  <div className="text-start">
                    <SeverityBadge severity={a.intensity === "عالي" ? "عالي" : a.intensity} />
                    <span className="text-xs text-muted-foreground block mt-1">{a.activity_date}</span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </MobileLayout>
  );
}

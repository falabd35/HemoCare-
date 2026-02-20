import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const painLocations = ["ركبة", "كاحل", "كوع", "كتف", "فخذ", "ذراع", "أخرى"];
const symptomTypes = ["ألم", "تورم", "تصلب", "خدر", "أخرى"];

export default function AddSymptomPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hasPain, setHasPain] = useState(true);
  const [painLocation, setPainLocation] = useState("ركبة");
  const [symptomType, setSymptomType] = useState("تورم");
  const [severity, setSeverity] = useState(5);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [pastSymptoms, setPastSymptoms] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("symptoms").select("*").eq("user_id", user.id)
        .order("log_date", { ascending: false }).limit(5)
        .then(({ data }) => setPastSymptoms(data || []));
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("symptoms").insert({
      user_id: user.id,
      has_pain: hasPain,
      pain_location: hasPain ? painLocation : null,
      symptom_type: hasPain ? symptomType : null,
      severity: hasPain ? severity : 0,
      notes: notes || null,
      log_date: new Date().toISOString().split("T")[0],
    });
    setLoading(false);
    if (error) toast.error("حدث خطأ");
    else { toast.success("تم حفظ الأعراض"); navigate("/symptoms"); }
  };

  const getSeverityLabel = (s: number) => {
    if (s >= 7) return "حاد";
    if (s >= 4) return "متوسط";
    return "خفيف";
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="الأعراض اليومية" subtitle="سجل حالتك الصحية اليوم" />
      <div className="px-4 py-6 space-y-4">
        <div className="bg-card rounded-xl p-5 border border-border space-y-5">
          <div className="text-center">
            <label className="text-sm font-semibold">هل يوجد ألم اليوم؟</label>
            <div className="flex gap-3 mt-2 justify-center">
              <button onClick={() => setHasPain(true)}
                className={`px-8 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${
                  hasPain ? "border-primary bg-primary text-primary-foreground" : "border-border"
                }`}>نعم</button>
              <button onClick={() => setHasPain(false)}
                className={`px-8 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${
                  !hasPain ? "border-primary bg-primary text-primary-foreground" : "border-border"
                }`}>لا</button>
            </div>
          </div>

          {hasPain && (
            <>
              <div>
                <label className="block text-sm font-semibold mb-1 text-center">مكان الألم</label>
                <select value={painLocation} onChange={(e) => setPainLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm">
                  {painLocations.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-center">نوع الأعراض</label>
                <select value={symptomType} onChange={(e) => setSymptomType(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm">
                  {symptomTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-center">شدة الألم (من 10)</label>
                <p className="text-xs text-muted-foreground text-center mb-2">10 = صراخ من شدة الألم</p>
                <input type="number" min="0" max="10" value={severity}
                  onChange={(e) => {
                    const v = parseInt(e.target.value);
                    if (!isNaN(v) && v >= 0 && v <= 10) setSeverity(v);
                  }}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm text-center"
                  placeholder="اكتب رقم من 0 إلى 10" />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold mb-1 text-center">ملاحظات</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border bg-secondary text-sm resize-none h-20"
              placeholder="اوصف الألم الموجود..." />
          </div>
        </div>

        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-accent text-accent-foreground rounded-xl font-semibold text-sm disabled:opacity-50">
          {loading ? "جاري الحفظ..." : "حفظ الأعراض"}
        </button>

        {pastSymptoms.length > 0 && (
          <>
            <h3 className="text-base font-bold text-center mt-6">سجل الأعراض السابقة</h3>
            {pastSymptoms.map((s) => (
              <div key={s.id} className="bg-card rounded-xl p-4 border border-border flex items-center justify-between">
                <span className="text-muted-foreground">‹</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-sm font-semibold">
                      {s.symptom_type ? `${s.symptom_type} ${getSeverityLabel(s.severity)}` : "لا يوجد أعراض"}
                      {s.pain_location ? ` – مكان: ${s.pain_location}` : ""}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-accent" />
                  </div>
                  <span className="text-xs text-muted-foreground">{s.log_date}</span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </MobileLayout>
  );
}

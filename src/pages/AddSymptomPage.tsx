import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Activity, FileText, AlertTriangle, ChevronLeft, Thermometer } from "lucide-react";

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

  const getSeverityColor = (s: number) => {
    if (s >= 7) return "text-destructive";
    if (s >= 4) return "text-[hsl(35,90%,55%)]";
    return "text-[hsl(145,60%,42%)]";
  };

  const getSeverityBg = (s: number) => {
    if (s >= 7) return "bg-destructive/10 border-destructive/30";
    if (s >= 4) return "bg-[hsl(35,90%,55%)]/10 border-[hsl(35,90%,55%)]/30";
    return "bg-[hsl(145,60%,42%)]/10 border-[hsl(145,60%,42%)]/30";
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="الأعراض اليومية" subtitle="سجل حالتك الصحية اليوم" />
      <div className="px-4 py-6 space-y-4 pb-8">
        {/* Pain Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-card rounded-2xl p-5 border border-border shadow-sm"
        >
          <div className="flex items-center gap-2 justify-center mb-3">
            <AlertTriangle size={18} className="text-primary" />
            <label className="text-sm font-bold text-foreground">هل يوجد ألم اليوم؟</label>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setHasPain(true)}
              className={`px-10 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                hasPain
                  ? "border-destructive bg-destructive text-destructive-foreground shadow-md scale-105"
                  : "border-border bg-background text-muted-foreground hover:border-muted-foreground"
              }`}>نعم</button>
            <button onClick={() => setHasPain(false)}
              className={`px-10 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                !hasPain
                  ? "border-[hsl(145,60%,42%)] bg-[hsl(145,60%,42%)] text-white shadow-md scale-105"
                  : "border-border bg-background text-muted-foreground hover:border-muted-foreground"
              }`}>لا</button>
          </div>
        </motion.div>

        <AnimatePresence>
          {hasPain && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4 overflow-hidden"
            >
              {/* Pain Location */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card rounded-2xl p-5 border border-border shadow-sm"
              >
                <div className="flex items-center gap-2 justify-center mb-3">
                  <MapPin size={18} className="text-accent" />
                  <label className="text-sm font-bold text-foreground">مكان الألم</label>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {painLocations.map(l => (
                    <button key={l} onClick={() => setPainLocation(l)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-all duration-200 ${
                        painLocation === l
                          ? "border-primary bg-primary text-primary-foreground shadow-sm scale-105"
                          : "border-border bg-background text-foreground hover:border-primary/50"
                      }`}>{l}</button>
                  ))}
                </div>
              </motion.div>

              {/* Symptom Type */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card rounded-2xl p-5 border border-border shadow-sm"
              >
                <div className="flex items-center gap-2 justify-center mb-3">
                  <Activity size={18} className="text-accent" />
                  <label className="text-sm font-bold text-foreground">نوع الأعراض</label>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {symptomTypes.map(t => (
                    <button key={t} onClick={() => setSymptomType(t)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-all duration-200 ${
                        symptomType === t
                          ? "border-primary bg-primary text-primary-foreground shadow-sm scale-105"
                          : "border-border bg-background text-foreground hover:border-primary/50"
                      }`}>{t}</button>
                  ))}
                </div>
              </motion.div>

              {/* Severity */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card rounded-2xl p-5 border border-border shadow-sm"
              >
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Thermometer size={18} className="text-accent" />
                  <label className="text-sm font-bold text-foreground">شدة الألم</label>
                </div>
                <p className="text-xs text-muted-foreground text-center mb-4">
                  من 0 (لا ألم) إلى 10 (صراخ من شدة الألم)
                </p>
                <div className="flex justify-center gap-1.5 mb-3">
                  {Array.from({ length: 11 }, (_, i) => (
                    <button key={i} onClick={() => setSeverity(i)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all duration-200 border ${
                        severity === i
                          ? `${getSeverityBg(i)} ${getSeverityColor(i)} border-2 scale-110 shadow-sm`
                          : "border-border bg-background text-muted-foreground hover:bg-muted"
                      }`}>
                      {i}
                    </button>
                  ))}
                </div>
                <div className="text-center">
                  <span className={`text-sm font-bold ${getSeverityColor(severity)}`}>
                    {getSeverityLabel(severity)} ({severity}/10)
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notes */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: hasPain ? 0.25 : 0.1 }}
          className="bg-card rounded-2xl p-5 border border-border shadow-sm"
        >
          <div className="flex items-center gap-2 justify-center mb-3">
            <FileText size={18} className="text-accent" />
            <label className="text-sm font-bold text-foreground">ملاحظات</label>
          </div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-muted/30 text-sm resize-none h-24 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="اوصف الألم الموجود..." />
        </motion.div>

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: hasPain ? 0.3 : 0.15 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSave} disabled={loading}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-2xl font-bold text-sm disabled:opacity-50 shadow-lg hover:shadow-xl transition-shadow"
        >
          {loading ? "جاري الحفظ..." : "💾 حفظ الأعراض"}
        </motion.button>

        {/* Past Symptoms */}
        {pastSymptoms.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            <h3 className="text-sm font-bold text-center mt-4 mb-3 text-muted-foreground">سجل الأعراض السابقة</h3>
            <div className="space-y-2.5">
              {pastSymptoms.map((s, index) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.06 }}
                  className="bg-card rounded-xl p-3.5 border border-border flex items-center justify-between shadow-sm"
                >
                  <ChevronLeft size={16} className="text-muted-foreground" />
                  <div className="text-right flex-1">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-sm font-semibold">
                        {s.symptom_type ? `${s.symptom_type} ${getSeverityLabel(s.severity)}` : "لا يوجد أعراض"}
                        {s.pain_location ? ` – ${s.pain_location}` : ""}
                      </span>
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        s.severity >= 7 ? "bg-destructive" : s.severity >= 4 ? "bg-[hsl(35,90%,55%)]" : "bg-[hsl(145,60%,42%)]"
                      }`} />
                    </div>
                    <span className="text-xs text-muted-foreground">{s.log_date}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </MobileLayout>
  );
}

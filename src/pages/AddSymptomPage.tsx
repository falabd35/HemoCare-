import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Calendar, Clock } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { BleedingIcon, SwellingIcon, JointPainIcon, FallIcon } from "@/components/icons/SymptomIcons";

const symptomOptions = [
  { id: "نزيف", label: "نزيف", Icon: BleedingIcon },
  { id: "تورم", label: "تورم", Icon: SwellingIcon },
  { id: "ألم مفاصل", label: "ألم مفاصل", Icon: JointPainIcon },
  { id: "سقوط / إصابة", label: "سقوط / إصابة", Icon: FallIcon },
];

export default function AddSymptomPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedSymptom, setSelectedSymptom] = useState("نزيف");
  const [severity, setSeverity] = useState(5);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [logDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [logTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  });

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("symptoms").insert({
      user_id: user.id,
      has_pain: true,
      pain_location: null,
      symptom_type: selectedSymptom,
      severity,
      notes: notes || null,
      log_date: logDate,
    });
    setLoading(false);
    if (error) {
      toast.error("حدث خطأ");
    } else {
      setSaved(true);
      toast.success("تم حفظ السجل");
      setTimeout(() => navigate("/symptoms"), 1200);
    }
  };

  const getSeverityColor = (s: number) => {
    if (s >= 7) return "text-destructive";
    if (s >= 4) return "text-[hsl(35,90%,55%)]";
    return "text-[hsl(145,60%,42%)]";
  };

  const cardVariants = {
    idle: { scale: 1, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
    selected: { scale: 1.02, boxShadow: "0 4px 12px rgba(26,75,132,0.15)" },
    tap: { scale: 0.95 },
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="سجل الأعراض اليومية" />

      <div className="px-4 py-5 space-y-6 pb-8">
        {/* Symptom Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <p className="text-sm font-bold text-foreground text-center mb-4">
            ما هو العرض الذي تشعر به؟
          </p>
          <div className="grid grid-cols-2 gap-3">
            {symptomOptions.map((opt, i) => {
               const isSelected = selectedSymptom === opt.id;
              const IconComp = opt.Icon;
              return (
                <motion.button
                  key={opt.id}
                  variants={cardVariants}
                  initial="idle"
                  animate={isSelected ? "selected" : "idle"}
                  whileTap="tap"
                  transition={{ duration: 0.2 }}
                  onClick={() => setSelectedSymptom(opt.id)}
                  className={`flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 transition-colors duration-200 ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card"
                  }`}
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <IconComp
                      size={32}
                      className={isSelected ? "text-primary" : "text-muted-foreground"}
                    />
                  </motion.div>
                  <span
                    className={`text-sm font-semibold ${
                      isSelected ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {opt.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Severity Slider */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-card rounded-2xl p-5 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-foreground">شدة الألم</span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                severity >= 7
                  ? "bg-destructive/10 text-destructive"
                  : severity >= 4
                  ? "bg-[hsl(35,90%,55%)]/10 text-[hsl(35,90%,55%)]"
                  : "bg-[hsl(145,60%,42%)]/10 text-[hsl(145,60%,42%)]"
              }`}
            >
              {severity} / 10
            </span>
          </div>

          <Slider
            value={[severity]}
            onValueChange={(v) => setSeverity(v[0])}
            min={0}
            max={10}
            step={1}
            className="my-3"
          />

          <div className="flex justify-between mt-2">
            <p className="text-xs text-muted-foreground">شديد جداً</p>
            <p className="text-xs text-muted-foreground">خفيف جداً</p>
          </div>
        </motion.div>

        {/* Date & Time */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-card rounded-2xl p-4 border border-border text-center">
            <p className="text-xs font-bold text-foreground mb-2">التاريخ</p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Calendar size={16} className="text-primary" />
              <span>{new Date(logDate).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border text-center">
            <p className="text-xs font-bold text-foreground mb-2">الوقت</p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Clock size={16} className="text-primary" />
              <span>{logTime}</span>
            </div>
          </div>
        </motion.div>

        {/* Notes */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <p className="text-sm font-bold text-foreground text-center mb-3">ملاحظات إضافية</p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-border bg-card text-sm resize-none h-28 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="اكتب أي ملاحظات إضافية هنا..."
          />
        </motion.div>

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={loading || saved}
          className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
            saved
              ? "bg-[hsl(145,60%,42%)] text-white"
              : "bg-primary text-primary-foreground shadow-lg hover:shadow-xl"
          } disabled:opacity-70`}
        >
          {saved ? (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-2"
            >
              <CheckCircle2 size={20} /> تم الحفظ بنجاح
            </motion.span>
          ) : loading ? (
            <span className="flex items-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              جاري الحفظ...
            </span>
          ) : (
            <>
              <CheckCircle2 size={18} /> حفظ السجل اليومي
            </>
          )}
        </motion.button>
      </div>
    </MobileLayout>
  );
}

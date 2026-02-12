import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { toast } from "sonner";

export default function DoctorPatientView() {
  const { patientId } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [doses, setDoses] = useState<any[]>([]);
  const [bleeding, setBleeding] = useState<any[]>([]);
  const [symptoms, setSymptoms] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState("");
  const [tab, setTab] = useState<"overview" | "doses" | "bleeding" | "symptoms" | "notes">("overview");

  useEffect(() => {
    if (!patientId) return;
    supabase.from("profiles").select("*").eq("user_id", patientId).single()
      .then(({ data }) => setProfile(data));
    supabase.from("doses").select("*").eq("user_id", patientId).order("dose_date", { ascending: false })
      .then(({ data }) => setDoses(data || []));
    supabase.from("bleeding_logs").select("*").eq("user_id", patientId).order("bleeding_date", { ascending: false })
      .then(({ data }) => setBleeding(data || []));
    supabase.from("symptoms").select("*").eq("user_id", patientId).order("log_date", { ascending: false })
      .then(({ data }) => setSymptoms(data || []));
    if (user) {
      supabase.from("doctor_notes").select("*").eq("patient_id", patientId).eq("doctor_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setNotes(data || []));
    }
  }, [patientId, user]);

  const addNote = async () => {
    if (!user || !patientId || !newNote.trim()) return;
    const { error } = await supabase.from("doctor_notes").insert({
      doctor_id: user.id,
      patient_id: patientId,
      note: newNote,
    });
    if (error) toast.error("خطأ في إضافة الملاحظة");
    else {
      toast.success("تمت إضافة الملاحظة");
      setNewNote("");
      supabase.from("doctor_notes").select("*").eq("patient_id", patientId).eq("doctor_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setNotes(data || []));
    }
  };

  const tabs = [
    { key: "overview", label: "نظرة عامة" },
    { key: "doses", label: "الجرعات" },
    { key: "bleeding", label: "النزيف" },
    { key: "symptoms", label: "الأعراض" },
    { key: "notes", label: "ملاحظات" },
  ] as const;

  return (
    <MobileLayout showNav={false}>
      <PageHeader title={profile?.full_name || "ملف المريض"} />
      <div className="px-4 py-4">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 overflow-x-auto">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}>{t.label}</button>
          ))}
        </div>

        {tab === "overview" && profile && (
          <div className="bg-card rounded-xl p-5 border border-border space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">العمر</span><span>{profile.age || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">نوع الهيموفيليا</span><span>{profile.hemophilia_type || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">شدة المرض</span><span>{profile.hemophilia_severity || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">فصيلة الدم</span><span>{profile.blood_type || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">جرعات مسجلة</span><span>{doses.length}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">نوبات نزيف</span><span>{bleeding.length}</span></div>
          </div>
        )}

        {tab === "doses" && (
          <div className="space-y-3">
            {doses.map(d => (
              <div key={d.id} className="bg-card rounded-xl p-4 border border-border text-sm">
                <div className="flex justify-between"><span>{d.factor_type}</span><span className="text-muted-foreground">{d.dose_date}</span></div>
                <p className="text-muted-foreground">{d.quantity} IU</p>
              </div>
            ))}
          </div>
        )}

        {tab === "bleeding" && (
          <div className="space-y-3">
            {bleeding.map(b => (
              <div key={b.id} className="bg-card rounded-xl p-4 border border-border text-sm">
                <div className="flex justify-between items-center">
                  <SeverityBadge severity={b.severity} />
                  <span className="text-muted-foreground">{b.bleeding_date}</span>
                </div>
                <p className="mt-1">{b.location} - {b.bleeding_type}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "symptoms" && (
          <div className="space-y-3">
            {symptoms.map(s => (
              <div key={s.id} className="bg-card rounded-xl p-4 border border-border text-sm">
                <div className="flex justify-between"><span>{s.symptom_type || "لا أعراض"}</span><span className="text-muted-foreground">{s.log_date}</span></div>
                {s.pain_location && <p className="text-muted-foreground">المكان: {s.pain_location}</p>}
              </div>
            ))}
          </div>
        )}

        {tab === "notes" && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <button onClick={addNote}
                className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-semibold">إضافة</button>
              <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none"
                placeholder="أضف ملاحظة..." />
            </div>
            {notes.map(n => (
              <div key={n.id} className="bg-card rounded-xl p-4 border border-border text-sm">
                <span className="text-muted-foreground text-xs">{n.visit_date}</span>
                <p className="mt-1">{n.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

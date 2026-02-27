import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Phone, MapPin, Info, Users, Building2, BookUser, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PhoneEditorProps {
  currentPhone: string | null;
  profileField: string;
  userId: string;
  onSaved: (newPhone: string) => void;
}

function PhoneEditor({ currentPhone, profileField, userId, onSaved }: PhoneEditorProps) {
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(currentPhone || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const trimmed = phone.trim();
    if (trimmed.length > 20) {
      toast.error("رقم الهاتف يجب أن يكون أقل من 20 حرف");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ [profileField]: trimmed || null } as any)
      .eq("user_id", userId);
    setSaving(false);
    if (error) {
      toast.error("حدث خطأ أثناء الحفظ");
    } else {
      toast.success("تم حفظ الرقم بنجاح");
      onSaved(trimmed);
      setEditing(false);
    }
  };

  if (!editing) {
    return (
      <button
        onClick={() => { setPhone(currentPhone || ""); setEditing(true); }}
        className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors flex-shrink-0"
        title="إضافة / تعديل رقم التواصل"
      >
        <BookUser size={15} className="text-accent" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 mt-2 w-full animate-fade-in">
      <button
        onClick={() => setEditing(false)}
        className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0"
      >
        <X size={14} className="text-destructive" />
      </button>
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 disabled:opacity-50"
      >
        {saving ? <Loader2 size={14} className="text-primary animate-spin" /> : <Check size={14} className="text-primary" />}
      </button>
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="أدخل رقم التواصل"
        className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm text-right"
        autoFocus
        dir="ltr"
      />
    </div>
  );
}

export default function EmergencyPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setProfile(data));
    }
  }, [user]);

  const callNumber = (num: string) => {
    if (num) window.open(`tel:${num}`);
  };

  const updateProfileField = (field: string, value: string) => {
    setProfile((prev: any) => prev ? { ...prev, [field]: value || null } : prev);
  };

  return (
    <MobileLayout showNav={true}>
      <PageHeader title="معلومات الطوارئ" subtitle="تواصل سريع في حالات النزيف الطارئة" />
      <div className="px-4 py-6 space-y-4">
        {/* Patient Info */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Info size={18} className="text-accent" />
            <h3 className="text-base font-bold">معلومات المريض</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">نوع الهيموفيليا</span><span>{profile?.hemophilia_type ? `نوع ${profile.hemophilia_type}` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">شدة المرض</span><span>{profile?.hemophilia_severity || "—"}</span></div>
          </div>
        </div>

        {/* Doctor */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-accent" />
              <h3 className="text-base font-bold">الطبيب المعالج</h3>
            </div>
            {user && (
              <PhoneEditor
                currentPhone={profile?.assigned_doctor_phone}
                profileField="assigned_doctor_phone"
                userId={user.id}
                onSaved={(v) => updateProfileField("assigned_doctor_phone", v)}
              />
            )}
          </div>
          <div className="text-right text-sm mb-3">
            <p className="font-semibold">{profile?.assigned_doctor_name || "لم يتم تحديد"}</p>
            <p className="text-muted-foreground">{profile?.assigned_doctor_specialty || ""}</p>
            {profile?.assigned_doctor_phone && (
              <p className="text-xs text-accent mt-1 font-medium" dir="ltr">📞 {profile.assigned_doctor_phone}</p>
            )}
          </div>
          {profile?.assigned_doctor_phone && (
            <button onClick={() => callNumber(profile.assigned_doctor_phone)}
              className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <Phone size={16} /> اتصال بالدكتور
            </button>
          )}
        </div>

        {/* Family Contact */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-accent" />
              <h3 className="text-base font-bold">شخص من العائلة</h3>
            </div>
            {user && (
              <PhoneEditor
                currentPhone={profile?.emergency_contact_phone}
                profileField="emergency_contact_phone"
                userId={user.id}
                onSaved={(v) => updateProfileField("emergency_contact_phone", v)}
              />
            )}
          </div>
          <div className="text-right text-sm mb-3">
            <p className="font-semibold">{profile?.emergency_contact_name || "لم يتم تحديد"} {profile?.emergency_contact_relation ? `(${profile.emergency_contact_relation})` : ""}</p>
            {profile?.emergency_contact_phone && (
              <p className="text-xs text-accent mt-1 font-medium" dir="ltr">📞 {profile.emergency_contact_phone}</p>
            )}
          </div>
          {profile?.emergency_contact_phone && (
            <button onClick={() => callNumber(profile.emergency_contact_phone)}
              className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <Phone size={16} /> اتصال بالعائلة
            </button>
          )}
        </div>

        {/* Nearest Hospital */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-accent" />
              <h3 className="text-base font-bold">أقرب مستشفى</h3>
            </div>
            {user && (
              <PhoneEditor
                currentPhone={profile?.nearest_hospital_phone}
                profileField="nearest_hospital_phone"
                userId={user.id}
                onSaved={(v) => updateProfileField("nearest_hospital_phone", v)}
              />
            )}
          </div>
          <div className="text-right text-sm mb-3">
            <p className="font-semibold">{profile?.nearest_hospital_name || "لم يتم تحديد"}</p>
            <p className="text-muted-foreground">{profile?.nearest_hospital_address || ""}</p>
            {profile?.nearest_hospital_phone && (
              <p className="text-xs text-accent mt-1 font-medium" dir="ltr">📞 {profile.nearest_hospital_phone}</p>
            )}
          </div>
          <div className="space-y-2">
            {profile?.nearest_hospital_phone && (
              <button onClick={() => callNumber(profile.nearest_hospital_phone)}
                className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
                <Phone size={16} /> اتصال بالمستشفى
              </button>
            )}
            <button className="w-full py-3 bg-secondary text-secondary-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2">
              <MapPin size={16} /> الحصول على الاتجاهات
            </button>
          </div>
        </div>

        {/* Emergency Call */}
        <button onClick={() => callNumber("123")}
          className="w-full py-4 bg-destructive text-destructive-foreground rounded-xl font-bold text-base flex items-center justify-center gap-2">
          <Phone size={20} /> اتصال طارئ
        </button>
      </div>
    </MobileLayout>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { useNavigate } from "react-router-dom";
import { Settings, Key, Globe, LogOut, Calendar, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [showVisitDialog, setShowVisitDialog] = useState(false);
  const [visits, setVisits] = useState<any[]>([]);
  const [visitForm, setVisitForm] = useState({ visit_date: new Date().toISOString().split("T")[0], doctor_name: "", hospital_name: "", notes: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle()
        .then(({ data }) => setProfile(data));
      supabase.from("doctor_visits").select("*").eq("user_id", user.id).order("visit_date", { ascending: false }).limit(5)
        .then(({ data }) => setVisits(data || []));
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const handleAddVisit = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("doctor_visits").insert({
      user_id: user.id,
      visit_date: visitForm.visit_date,
      doctor_name: visitForm.doctor_name || null,
      hospital_name: visitForm.hospital_name || null,
      notes: visitForm.notes || null,
    });
    setSaving(false);
    if (error) {
      toast.error("حدث خطأ أثناء الحفظ");
      return;
    }
    toast.success("تم إضافة الزيارة بنجاح");
    setShowVisitDialog(false);
    setVisitForm({ visit_date: new Date().toISOString().split("T")[0], doctor_name: "", hospital_name: "", notes: "" });
    // Refresh visits
    const { data } = await supabase.from("doctor_visits").select("*").eq("user_id", user.id).order("visit_date", { ascending: false }).limit(5);
    setVisits(data || []);
  };
  return (
    <MobileLayout>
      <PageHeader title="الملف الشخصي" showBack={false} />

      <div className="px-4 py-6 space-y-4">
        {/* Avatar & Name */}
        <div className="bg-card rounded-xl p-6 border border-border text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-3">
            <span className="text-3xl">👤</span>
          </div>
          <h2 className="text-lg font-bold">{profile?.full_name || "مستخدم"}</h2>
          {profile?.hemophilia_type && (
            <span className="inline-block mt-2 px-4 py-1 bg-primary text-primary-foreground text-xs rounded-full font-semibold">
              هيموفيليا {profile.hemophilia_type} • {profile.hemophilia_severity || "متوسطة"}
            </span>
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-3">
          <h3 className="text-base font-bold text-center">المعلومات الأساسية</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">العمر</span><span>{profile?.age ? `${profile.age} سنة` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">الوزن</span><span>{profile?.weight ? `${profile.weight} كجم` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">فصيلة الدم</span><span>{profile?.blood_type || "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">الطبيب المعالج</span><span>{profile?.assigned_doctor_name || "—"}</span></div>
          </div>
        </div>

        {/* Medical Follow-up */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-3">
          <h3 className="text-base font-bold text-center">متابعة طبية</h3>
          
          {visits.length > 0 ? (
            <div className="space-y-2">
              {visits.map((v) => (
                <div key={v.id} className="flex items-center justify-between text-sm bg-muted/50 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground text-xs">{v.visit_date}</span>
                  <div className="text-right">
                    <span className="font-medium">{v.doctor_name || "زيارة طبيب"}</span>
                    {v.hospital_name && <p className="text-xs text-muted-foreground">{v.hospital_name}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-sm text-muted-foreground">
              <Calendar size={18} className="inline ml-1" />
              لا توجد زيارات مسجلة
            </div>
          )}

          <button
            onClick={() => setShowVisitDialog(true)}
            className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            إضافة زيارة جديدة
          </button>
        </div>

        {/* Add Visit Dialog */}
        <Dialog open={showVisitDialog} onOpenChange={setShowVisitDialog}>
          <DialogContent className="max-w-[90vw] rounded-2xl" dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة زيارة طبيب</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>تاريخ الزيارة</Label>
                <Input type="date" value={visitForm.visit_date} onChange={(e) => setVisitForm({ ...visitForm, visit_date: e.target.value })} />
              </div>
              <div>
                <Label>اسم الطبيب</Label>
                <Input placeholder="اسم الطبيب" value={visitForm.doctor_name} onChange={(e) => setVisitForm({ ...visitForm, doctor_name: e.target.value })} />
              </div>
              <div>
                <Label>المستشفى / العيادة</Label>
                <Input placeholder="اسم المكان" value={visitForm.hospital_name} onChange={(e) => setVisitForm({ ...visitForm, hospital_name: e.target.value })} />
              </div>
              <div>
                <Label>ملاحظات</Label>
                <Textarea placeholder="ملاحظات إضافية" value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} />
              </div>
              <button
                onClick={handleAddVisit}
                disabled={saving}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm disabled:opacity-50"
              >
                {saving ? "جاري الحفظ..." : "حفظ الزيارة"}
              </button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Settings */}
        <div className="bg-card rounded-xl p-5 border border-border space-y-1">
          <h3 className="text-base font-bold text-center mb-3">إعدادات شخصية</h3>
          <button onClick={() => navigate("/profile/edit")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Settings size={18} className="text-muted-foreground" /> تعديل البيانات الشخصية</span>
          </button>
          <button onClick={() => toast.info("قريباً")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Key size={18} className="text-muted-foreground" /> تغيير كلمة المرور</span>
          </button>
          <button onClick={() => toast.info("قريباً")} className="flex items-center justify-between w-full py-3 text-sm">
            <ChevronBtn />
            <span className="flex items-center gap-2"><Globe size={18} className="text-muted-foreground" /> اللغة</span>
          </button>
          <button onClick={handleSignOut} className="flex items-center justify-between w-full py-3 text-sm text-destructive">
            <ChevronBtn />
            <span className="flex items-center gap-2"><LogOut size={18} /> تسجيل الخروج</span>
          </button>
        </div>
      </div>
    </MobileLayout>
  );
}

function ChevronBtn() {
  return <span className="text-muted-foreground">‹</span>;
}

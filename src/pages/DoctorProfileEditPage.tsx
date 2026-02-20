import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const PROFESSIONAL_TITLES = [
  "دكتور",
  "أخصائي",
  "استشاري",
  "نائب",
  "ممارس عام",
];

export default function DoctorProfileEditPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    professional_title: "",
    specialty: "",
    workplace: "",
    license_number: "",
    years_experience: "",
    phone: "",
  });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("full_name, professional_title, specialty, workplace, license_number, years_experience, phone")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setForm({
            full_name: data.full_name || "",
            professional_title: (data as any).professional_title || "",
            specialty: data.specialty || "",
            workplace: data.workplace || "",
            license_number: data.license_number || "",
            years_experience: data.years_experience?.toString() || "",
            phone: data.phone || "",
          });
        }
      });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (!form.full_name.trim()) {
      toast.error("يرجى إدخال الاسم الكامل");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name.trim(),
        professional_title: form.professional_title || null,
        specialty: form.specialty.trim() || null,
        workplace: form.workplace.trim() || null,
        license_number: form.license_number.trim() || null,
        years_experience: form.years_experience ? parseInt(form.years_experience) : null,
        phone: form.phone.trim() || null,
      } as any)
      .eq("user_id", user.id);

    setLoading(false);
    if (error) {
      toast.error("حدث خطأ أثناء الحفظ");
    } else {
      toast.success("تم حفظ التعديلات بنجاح");
      navigate("/doctor/profile");
    }
  };

  return (
    <DoctorLayout>
      <div className="bg-card px-5 pt-6 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-foreground">تعديل البيانات</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 pt-4 pb-28 space-y-4">
        <div className="space-y-2">
          <Label>الاسم الكامل</Label>
          <Input
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="الاسم الكامل"
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label>المسمى المهني</Label>
          <Select value={form.professional_title} onValueChange={(v) => setForm({ ...form, professional_title: v })}>
            <SelectTrigger dir="rtl">
              <SelectValue placeholder="اختر المسمى المهني" />
            </SelectTrigger>
            <SelectContent>
              {PROFESSIONAL_TITLES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>التخصص</Label>
          <Input
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            placeholder="مثال: أمراض الدم"
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label>مكان العمل</Label>
          <Input
            value={form.workplace}
            onChange={(e) => setForm({ ...form, workplace: e.target.value })}
            placeholder="اسم المستشفى"
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label>رقم الترخيص</Label>
          <Input
            value={form.license_number}
            onChange={(e) => setForm({ ...form, license_number: e.target.value })}
            placeholder="رقم الترخيص الطبي"
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label>سنوات الخبرة</Label>
          <Input
            type="number"
            value={form.years_experience}
            onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
            placeholder="عدد سنوات الخبرة"
            dir="rtl"
            min={0}
          />
        </div>

        <div className="space-y-2">
          <Label>رقم الهاتف</Label>
          <Input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="05XXXXXXXX"
            dir="ltr"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save size={18} />
          {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>
    </DoctorLayout>
  );
}

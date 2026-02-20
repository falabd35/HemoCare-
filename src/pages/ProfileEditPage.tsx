import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function ProfileEditPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "", age: "", weight: "", blood_type: "",
    hemophilia_type: "", hemophilia_severity: "", phone: "",
    assigned_doctor_name: "", assigned_doctor_specialty: "", assigned_doctor_phone: "",
    emergency_contact_name: "", emergency_contact_phone: "", emergency_contact_relation: "",
    nearest_hospital_name: "", nearest_hospital_address: "", nearest_hospital_phone: "",
    has_joint_replacement: false, replaced_joint: "", replaced_joint_other: "",
  });
  const [hasJointReplacement, setHasJointReplacement] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle()
        .then(({ data }) => {
          if (data) {
            const jr = !!(data as any).has_joint_replacement;
            setHasJointReplacement(jr);
            setForm({
              full_name: data.full_name || "",
              age: data.age?.toString() || "",
              weight: data.weight?.toString() || "",
              blood_type: data.blood_type || "",
              hemophilia_type: data.hemophilia_type || "",
              hemophilia_severity: data.hemophilia_severity || "",
              phone: data.phone || "",
              assigned_doctor_name: data.assigned_doctor_name || "",
              assigned_doctor_specialty: data.assigned_doctor_specialty || "",
              assigned_doctor_phone: data.assigned_doctor_phone || "",
              emergency_contact_name: data.emergency_contact_name || "",
              emergency_contact_phone: data.emergency_contact_phone || "",
              emergency_contact_relation: data.emergency_contact_relation || "",
              nearest_hospital_name: data.nearest_hospital_name || "",
              nearest_hospital_address: data.nearest_hospital_address || "",
              nearest_hospital_phone: data.nearest_hospital_phone || "",
              has_joint_replacement: jr,
              replaced_joint: (data as any).replaced_joint || "",
              replaced_joint_other: (data as any).replaced_joint_other || "",
            });
          }
        });
    }
  }, [user]);

  const validateForm = (): string | null => {
    if (form.full_name.length > 200) return "الاسم يجب أن يكون أقل من 200 حرف";
    if (form.full_name.trim().length === 0) return "الاسم مطلوب";
    const age = form.age ? parseInt(form.age) : null;
    if (age !== null && (age < 0 || age > 150)) return "العمر يجب أن يكون بين 0 و 150";
    const weight = form.weight ? parseFloat(form.weight) : null;
    if (weight !== null && (weight <= 0 || weight >= 500)) return "الوزن يجب أن يكون بين 0 و 500";
    const phoneFields = [form.phone, form.assigned_doctor_phone, form.emergency_contact_phone, form.nearest_hospital_phone];
    for (const p of phoneFields) {
      if (p && p.length > 20) return "رقم الهاتف يجب أن يكون أقل من 20 حرف";
    }
    const nameFields = [form.assigned_doctor_name, form.emergency_contact_name, form.nearest_hospital_name];
    for (const n of nameFields) {
      if (n && n.length > 200) return "الاسم يجب أن يكون أقل من 200 حرف";
    }
    return null;
  };

  const handleSave = async () => {
    if (!user) return;
    const validationError = validateForm();
    if (validationError) { toast.error(validationError); return; }
    setLoading(true);
    const { error } = await supabase.from("profiles").update({
      ...form,
      age: form.age ? parseInt(form.age) : null,
      weight: form.weight ? parseFloat(form.weight) : null,
      has_joint_replacement: hasJointReplacement,
      replaced_joint: hasJointReplacement ? form.replaced_joint : null,
      replaced_joint_other: hasJointReplacement && form.replaced_joint === "أخرى" ? form.replaced_joint_other : null,
    } as any).eq("user_id", user.id);
    setLoading(false);
    if (error) toast.error("حدث خطأ في حفظ البيانات");
    else { toast.success("تم الحفظ بنجاح"); navigate("/profile"); }
  };

  const handleFieldChange = useCallback((field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="تعديل البيانات الشخصية" />
      <div className="px-4 py-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">الاسم الكامل</label>
          <input type="text" value={form.full_name} onChange={e => handleFieldChange("full_name", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">العمر</label>
          <input type="number" value={form.age} onChange={e => handleFieldChange("age", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">الوزن (كجم)</label>
          <input type="number" value={form.weight} onChange={e => handleFieldChange("weight", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">فصيلة الدم</label>
          <select value={form.blood_type} onChange={(e) => handleFieldChange("blood_type", e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">نوع الهيموفيليا</label>
          <select value={form.hemophilia_type} onChange={(e) => handleFieldChange("hemophilia_type", e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            <option value="A">هيموفيليا A</option>
            <option value="B">هيموفيليا B</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">شدة المرض</label>
          <select value={form.hemophilia_severity} onChange={(e) => handleFieldChange("hemophilia_severity", e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            <option value="خفيفة">خفيفة</option>
            <option value="متوسطة">متوسطة</option>
            <option value="شديدة">شديدة</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
          <input type="tel" value={form.phone} onChange={e => handleFieldChange("phone", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>

        <h3 className="text-base font-bold pt-2">استبدال المفاصل</h3>
        <div className="flex items-center gap-3">
          <label className="block text-sm font-medium">هل قمت بعملية استبدال مفصل؟</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setHasJointReplacement(true); setForm(prev => ({ ...prev, has_joint_replacement: true })); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${hasJointReplacement ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"}`}>
              نعم
            </button>
            <button type="button" onClick={() => { setHasJointReplacement(false); setForm(prev => ({ ...prev, has_joint_replacement: false, replaced_joint: "", replaced_joint_other: "" })); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${!hasJointReplacement ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"}`}>
              لا
            </button>
          </div>
        </div>
        {hasJointReplacement && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">أي مفصل تم استبداله؟</label>
              <select value={form.replaced_joint} onChange={(e) => handleFieldChange("replaced_joint", e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
                <option value="">اختر المفصل</option>
                <option value="الركبة اليمنى">الركبة اليمنى</option>
                <option value="الركبة اليسرى">الركبة اليسرى</option>
                <option value="الورك الأيمن">الورك الأيمن</option>
                <option value="الورك الأيسر">الورك الأيسر</option>
                <option value="الكتف الأيمن">الكتف الأيمن</option>
                <option value="الكتف الأيسر">الكتف الأيسر</option>
                <option value="الكوع الأيمن">الكوع الأيمن</option>
                <option value="الكوع الأيسر">الكوع الأيسر</option>
                <option value="الكاحل الأيمن">الكاحل الأيمن</option>
                <option value="الكاحل الأيسر">الكاحل الأيسر</option>
                <option value="أخرى">أخرى</option>
              </select>
            </div>
            {form.replaced_joint === "أخرى" && (
              <div>
                <label className="block text-sm font-medium mb-1">اكتب اسم المفصل</label>
                <input type="text" value={form.replaced_joint_other} onChange={e => handleFieldChange("replaced_joint_other", e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" placeholder="مثال: مفصل الإبهام" />
              </div>
            )}
          </>
        )}

        <h3 className="text-base font-bold pt-2">الطبيب المعالج</h3>
        <div>
          <label className="block text-sm font-medium mb-1">اسم الطبيب</label>
          <input type="text" value={form.assigned_doctor_name} onChange={e => handleFieldChange("assigned_doctor_name", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">التخصص</label>
          <input type="text" value={form.assigned_doctor_specialty} onChange={e => handleFieldChange("assigned_doctor_specialty", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">رقم هاتف الطبيب</label>
          <input type="tel" value={form.assigned_doctor_phone} onChange={e => handleFieldChange("assigned_doctor_phone", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <h3 className="text-base font-bold pt-2">جهة اتصال الطوارئ</h3>
        <div>
          <label className="block text-sm font-medium mb-1">الاسم</label>
          <input type="text" value={form.emergency_contact_name} onChange={e => handleFieldChange("emergency_contact_name", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
          <input type="tel" value={form.emergency_contact_phone} onChange={e => handleFieldChange("emergency_contact_phone", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">صلة القرابة</label>
          <input type="text" value={form.emergency_contact_relation} onChange={e => handleFieldChange("emergency_contact_relation", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <h3 className="text-base font-bold pt-2">أقرب مستشفى</h3>
        <div>
          <label className="block text-sm font-medium mb-1">اسم المستشفى</label>
          <input type="text" value={form.nearest_hospital_name} onChange={e => handleFieldChange("nearest_hospital_name", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">العنوان</label>
          <input type="text" value={form.nearest_hospital_address} onChange={e => handleFieldChange("nearest_hospital_address", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
          <input type="tel" value={form.nearest_hospital_phone} onChange={e => handleFieldChange("nearest_hospital_phone", e.target.value)} className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm" />
        </div>

        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm disabled:opacity-50 mt-4">
          {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>
    </MobileLayout>
  );
}

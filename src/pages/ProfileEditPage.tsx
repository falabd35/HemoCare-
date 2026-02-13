import { useState, useEffect } from "react";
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
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("*").eq("user_id", user.id).single()
        .then(({ data }) => {
          if (data) {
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
    }).eq("user_id", user.id);
    setLoading(false);
    if (error) toast.error("حدث خطأ في حفظ البيانات");
    else { toast.success("تم الحفظ بنجاح"); navigate("/profile"); }
  };

  const Field = ({ label, field, type = "text", placeholder = "" }: { label: string; field: string; type?: string; placeholder?: string }) => (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type={type}
        value={(form as any)[field]}
        onChange={(e) => setForm({ ...form, [field]: e.target.value })}
        className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm"
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="تعديل البيانات الشخصية" />
      <div className="px-4 py-6 space-y-4">
        <Field label="الاسم الكامل" field="full_name" />
        <Field label="العمر" field="age" type="number" />
        <Field label="الوزن (كجم)" field="weight" type="number" />
        <div>
          <label className="block text-sm font-medium mb-1">فصيلة الدم</label>
          <select value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">نوع الهيموفيليا</label>
          <select value={form.hemophilia_type} onChange={(e) => setForm({ ...form, hemophilia_type: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            <option value="A">هيموفيليا A</option>
            <option value="B">هيموفيليا B</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">شدة المرض</label>
          <select value={form.hemophilia_severity} onChange={(e) => setForm({ ...form, hemophilia_severity: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm">
            <option value="">اختر</option>
            <option value="خفيفة">خفيفة</option>
            <option value="متوسطة">متوسطة</option>
            <option value="شديدة">شديدة</option>
          </select>
        </div>
        <Field label="رقم الهاتف" field="phone" type="tel" />
        <h3 className="text-base font-bold pt-2">الطبيب المعالج</h3>
        <Field label="اسم الطبيب" field="assigned_doctor_name" />
        <Field label="التخصص" field="assigned_doctor_specialty" />
        <Field label="رقم هاتف الطبيب" field="assigned_doctor_phone" type="tel" />
        <h3 className="text-base font-bold pt-2">جهة اتصال الطوارئ</h3>
        <Field label="الاسم" field="emergency_contact_name" />
        <Field label="رقم الهاتف" field="emergency_contact_phone" type="tel" />
        <Field label="صلة القرابة" field="emergency_contact_relation" />
        <h3 className="text-base font-bold pt-2">أقرب مستشفى</h3>
        <Field label="اسم المستشفى" field="nearest_hospital_name" />
        <Field label="العنوان" field="nearest_hospital_address" />
        <Field label="رقم الهاتف" field="nearest_hospital_phone" type="tel" />

        <button onClick={handleSave} disabled={loading}
          className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm disabled:opacity-50 mt-4">
          {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>
    </MobileLayout>
  );
}

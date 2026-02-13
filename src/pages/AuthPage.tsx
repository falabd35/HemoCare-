import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { User, Calendar, Weight, Mail, Lock, UserPlus, ChevronDown } from "lucide-react";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [hemophiliaType, setHemophiliaType] = useState("");
  const [hemophiliaSeverity, setHemophiliaSeverity] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
        toast.success("تم تسجيل الدخول بنجاح");
      } else {
        await signUp(email, password, fullName, "patient");
        // Update profile with medical data
        const { data: { user: newUser } } = await supabase.auth.getUser();
        if (newUser) {
          await supabase.from("profiles").update({
            age: age ? parseInt(age) : null,
            weight: weight ? parseFloat(weight) : null,
            hemophilia_type: hemophiliaType || null,
            hemophilia_severity: hemophiliaSeverity || null,
          }).eq("user_id", newUser.id);
        }
        toast.success("تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني");
      }
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 pr-12 rounded-xl border border-border bg-card text-sm text-right placeholder:text-muted-foreground";
  const iconClass =
    "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground";

  if (isLogin) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6">
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* Logo */}
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-16">
            <span className="text-3xl">💧</span>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-right">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className={iconClass} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="أدخل بريدك الإلكتروني"
                  dir="rtl"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-right">كلمة المرور</label>
              <div className="relative">
                <Lock className={iconClass} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="أدخل كلمة المرور"
                  dir="rtl"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50"
            >
              {loading ? "جاري التحميل..." : "دخول"}
            </button>
          </form>

          <button
            onClick={() => setIsLogin(false)}
            className="mt-4 text-sm text-accent"
          >
            ليس لديك حساب؟ <span className="font-semibold">تسجيل حساب جديد</span>
          </button>
        </div>
      </div>
    );
  }

  // Signup view
  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6 py-8 overflow-y-auto">
      {/* Logo */}
      <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4">
        <span className="text-2xl">💧</span>
      </div>

      <h1 className="text-xl font-bold text-foreground mb-6">إنشاء حساب جديد</h1>

      <form onSubmit={handleSubmit} className="space-y-4 flex-1">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">الاسم</label>
          <div className="relative">
            <User className={iconClass} />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
              placeholder="أدخل اسمك"
              required
            />
          </div>
        </div>

        {/* Age */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">العمر</label>
          <div className="relative">
            <Calendar className={iconClass} />
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className={inputClass}
              placeholder="أدخل عمرك"
            />
          </div>
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">الوزن</label>
          <div className="relative">
            <Weight className={iconClass} />
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={inputClass}
              placeholder="أدخل وزنك (كجم)"
            />
          </div>
        </div>

        {/* Hemophilia Type */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">نوع الهيموفيليا</label>
          <div className="relative">
            <ChevronDown className={iconClass} />
            <select
              value={hemophiliaType}
              onChange={(e) => setHemophiliaType(e.target.value)}
              className={inputClass + " appearance-none"}
            >
              <option value="">اختر النوع</option>
              <option value="A">هيموفيليا A</option>
              <option value="B">هيموفيليا B</option>
            </select>
          </div>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">شدة المرض</label>
          <div className="relative">
            <ChevronDown className={iconClass} />
            <select
              value={hemophiliaSeverity}
              onChange={(e) => setHemophiliaSeverity(e.target.value)}
              className={inputClass + " appearance-none"}
            >
              <option value="">اختر الشدة</option>
              <option value="خفيفة">خفيفة</option>
              <option value="متوسطة">متوسطة</option>
              <option value="شديدة">شديدة</option>
            </select>
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">البريد الإلكتروني</label>
          <div className="relative">
            <Mail className={iconClass} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="أدخل بريدك الإلكتروني"
              dir="rtl"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium mb-1 text-right">كلمة المرور</label>
          <div className="relative">
            <Lock className={iconClass} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="أدخل كلمة المرور"
              dir="rtl"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          {loading ? "جاري التحميل..." : "إنشاء حساب"}
        </button>
      </form>

      <button
        onClick={() => setIsLogin(true)}
        className="mt-4 mb-4 text-sm text-accent text-center"
      >
        لديك حساب بالفعل؟ <span className="font-semibold">تسجيل الدخول</span>
      </button>
    </div>
  );
}

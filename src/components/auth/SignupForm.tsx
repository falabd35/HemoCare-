import { useState, useCallback } from "react";
import { User, Calendar, Weight, Mail, Lock, UserPlus, ChevronDown, Upload, Stethoscope, Heart } from "lucide-react";

const inputClass =
  "w-full px-4 py-3 pr-12 rounded-xl border border-border bg-card text-sm text-right placeholder:text-muted-foreground";
const iconClass =
  "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground";

interface SignupFormProps {
  loading: boolean;
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    role: "patient" | "doctor";
    age?: string;
    weight?: string;
    hemophiliaType?: string;
    hemophiliaSeverity?: string;
    verificationFile?: File;
  }) => void;
  onSwitchToLogin: () => void;
}

export default function SignupForm({ loading, onSubmit, onSwitchToLogin }: SignupFormProps) {
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [hemophiliaType, setHemophiliaType] = useState("");
  const [hemophiliaSeverity, setHemophiliaSeverity] = useState("");
  const [verificationFile, setVerificationFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "doctor" && !verificationFile) {
      return;
    }
    onSubmit({
      email,
      password,
      fullName,
      role,
      age,
      weight,
      hemophiliaType,
      hemophiliaSeverity,
      verificationFile: verificationFile || undefined,
    });
  };

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setVerificationFile(e.target.files[0]);
    }
  }, []);

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6 py-8 overflow-y-auto">
      <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4">
        <span className="text-2xl">💧</span>
      </div>

      <h1 className="text-xl font-bold text-foreground mb-6">إنشاء حساب جديد</h1>

      {/* Role Selection */}
      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={() => setRole("patient")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-semibold transition-colors ${
            role === "patient"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground"
          }`}
        >
          <Heart size={18} />
          مريض
        </button>
        <button
          type="button"
          onClick={() => setRole("doctor")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-semibold transition-colors ${
            role === "doctor"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground"
          }`}
        >
          <Stethoscope size={18} />
          طبيب
        </button>
      </div>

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

        {/* Patient-specific fields */}
        {role === "patient" && (
          <>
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
          </>
        )}

        {/* Doctor verification */}
        {role === "doctor" && (
          <div>
            <label className="block text-sm font-medium mb-1 text-right">
              صورة كارنيه نقابة الأطباء <span className="text-destructive">*</span>
            </label>
            <label className="flex items-center justify-center gap-2 w-full py-4 rounded-xl border-2 border-dashed border-border bg-card cursor-pointer hover:border-primary/50 transition-colors">
              <Upload size={20} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {verificationFile ? verificationFile.name : "اضغط لرفع الصورة"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                required
              />
            </label>
            <p className="text-xs text-muted-foreground mt-1 text-right">
              سيتم مراجعة الكارنيه للتحقق من هويتك كطبيب
            </p>
          </div>
        )}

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

      <button onClick={onSwitchToLogin} className="mt-4 mb-4 text-sm text-accent text-center">
        لديك حساب بالفعل؟ <span className="font-semibold">تسجيل الدخول</span>
      </button>
    </div>
  );
}

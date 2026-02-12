import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
        toast.success("تم تسجيل الدخول بنجاح");
      } else {
        await signUp(email, password, fullName, role);
        toast.success("تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني");
      }
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col">
      <div className="bg-primary text-primary-foreground px-6 py-10 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary-foreground/20 rounded-full flex items-center justify-center">
          <span className="text-2xl">🩸</span>
        </div>
        <h1 className="text-2xl font-bold">هيموكير</h1>
        <p className="text-sm opacity-80 mt-1">تطبيق متابعة مرضى الهيموفيليا</p>
      </div>

      <div className="flex-1 px-6 py-6">
        <div className="flex mb-6 bg-secondary rounded-lg p-1">
          <button
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${
              isLogin ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
            onClick={() => setIsLogin(true)}
          >
            تسجيل الدخول
          </button>
          <button
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${
              !isLogin ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
            onClick={() => setIsLogin(false)}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">الاسم الكامل</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm"
                  placeholder="أدخل اسمك الكامل"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">نوع الحساب</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("patient")}
                    className={`flex-1 py-3 rounded-lg text-sm font-semibold border-2 transition-colors ${
                      role === "patient"
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    🏥 مريض
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("doctor")}
                    className={`flex-1 py-3 rounded-lg text-sm font-semibold border-2 transition-colors ${
                      role === "doctor"
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    👨‍⚕️ طبيب
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm"
              placeholder="example@email.com"
              dir="ltr"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border bg-card text-sm"
              placeholder="••••••••"
              dir="ltr"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-accent text-accent-foreground rounded-lg font-semibold text-sm disabled:opacity-50 transition-colors"
          >
            {loading ? "جاري التحميل..." : isLogin ? "تسجيل الدخول" : "إنشاء حساب"}
          </button>
        </form>
      </div>
    </div>
  );
}

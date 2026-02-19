import { useState } from "react";
import { Mail, Lock } from "lucide-react";

const inputClass =
  "w-full px-4 py-3 pr-12 rounded-xl border border-border bg-card text-sm text-right placeholder:text-muted-foreground";
const iconClass =
  "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground";

interface LoginFormProps {
  loading: boolean;
  onSubmit: (email: string, password: string) => void;
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
}

export default function LoginForm({ loading, onSubmit, onSwitchToSignup, onForgotPassword }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6">
      <div className="flex-1 flex flex-col items-center justify-center">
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
            <div className="text-right mt-1">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-xs text-accent hover:underline"
              >
                نسيت كلمة المرور؟
              </button>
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

        <button onClick={onSwitchToSignup} className="mt-4 text-sm text-accent">
          ليس لديك حساب؟ <span className="font-semibold">تسجيل حساب جديد</span>
        </button>
      </div>
    </div>
  );
}

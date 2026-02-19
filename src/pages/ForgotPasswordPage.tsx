import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const inputClass =
  "w-full px-4 py-3 pr-12 rounded-xl border border-border bg-card text-sm text-right placeholder:text-muted-foreground";
const iconClass =
  "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground";

interface ForgotPasswordPageProps {
  onBack: () => void;
}

export default function ForgotPasswordPage({ onBack }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
      toast.success("تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-10">
          <span className="text-3xl">💧</span>
        </div>

        <h1 className="text-xl font-bold text-foreground mb-2 text-right w-full">
          نسيت كلمة المرور؟
        </h1>
        <p className="text-sm text-muted-foreground text-right w-full mb-6">
          أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
        </p>

        {sent ? (
          <div className="w-full bg-accent/10 border border-accent/30 rounded-xl p-5 text-center">
            <div className="text-3xl mb-3">📩</div>
            <p className="text-sm font-medium text-foreground mb-1">تم إرسال الرابط!</p>
            <p className="text-xs text-muted-foreground">
              تحقق من بريدك الإلكتروني واتبع التعليمات لإعادة تعيين كلمة المرور.
            </p>
          </div>
        ) : (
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50"
            >
              {loading ? "جاري الإرسال..." : "إرسال رابط إعادة التعيين"}
            </button>
          </form>
        )}

        <button
          onClick={onBack}
          className="mt-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowRight size={16} />
          العودة لتسجيل الدخول
        </button>
      </div>
    </div>
  );
}

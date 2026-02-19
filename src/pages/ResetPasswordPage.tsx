import { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const inputClass =
  "w-full px-4 py-3 pr-12 rounded-xl border border-border bg-card text-sm text-right placeholder:text-muted-foreground";
const iconClass =
  "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [validSession, setValidSession] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase exchanges the recovery token from the URL hash automatically
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setValidSession(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }
    if (password.length < 6) {
      toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("تم تغيير كلمة المرور بنجاح");
      await supabase.auth.signOut();
      navigate("/auth");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  if (!validSession) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col items-center justify-center px-6">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-6">
          <span className="text-3xl">💧</span>
        </div>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">جاري التحقق من الرابط...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col px-6">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-10">
          <span className="text-3xl">💧</span>
        </div>

        <h1 className="text-xl font-bold text-foreground mb-2 text-right w-full">
          إعادة تعيين كلمة المرور
        </h1>
        <p className="text-sm text-muted-foreground text-right w-full mb-6">
          أدخل كلمة المرور الجديدة.
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-right">كلمة المرور الجديدة</label>
            <div className="relative">
              <Lock className={iconClass} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="أدخل كلمة المرور الجديدة"
                dir="rtl"
                required
                minLength={6}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-right">تأكيد كلمة المرور</label>
            <div className="relative">
              <Lock className={iconClass} />
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                placeholder="أعد إدخال كلمة المرور"
                dir="rtl"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50"
          >
            {loading ? "جاري الحفظ..." : "حفظ كلمة المرور الجديدة"}
          </button>
        </form>
      </div>
    </div>
  );
}

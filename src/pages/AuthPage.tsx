import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";
import ForgotPasswordPage from "./ForgotPasswordPage";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<"login" | "signup" | "forgot" | "verify">("login");
  const [verifyEmail, setVerifyEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("تم تسجيل الدخول بنجاح");
      // Don't navigate here — let AppRoutes handle redirect based on role
    } catch (err: any) {
      // Surface a clear message if email is not confirmed yet
      if (err.message?.toLowerCase().includes("email not confirmed")) {
        toast.error("يرجى تأكيد بريدك الإلكتروني أولاً. تحقق من صندوق الوارد.");
      } else {
        toast.error(err.message || "حدث خطأ");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: "patient" | "doctor";
    age?: string;
    weight?: string;
    hemophiliaType?: string;
    hemophiliaSeverity?: string;
    verificationFile?: File;
  }) => {
    setLoading(true);
    try {
      // Pass all medical data to signUp — the edge function persists everything atomically
      await signUp(data.email, data.password, data.fullName, data.role, {
        age: data.age,
        weight: data.weight,
        hemophiliaType: data.hemophiliaType,
        hemophiliaSeverity: data.hemophiliaSeverity,
      });

      // Doctor verification file is uploaded separately (requires knowing user ID)
      if (data.role === "doctor" && data.verificationFile) {
        const { data: { user: newUser } } = await supabase.auth.getUser();
        if (newUser) {
          const ext = data.verificationFile.name.split(".").pop();
          const filePath = `${newUser.id}/card.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from("verification-docs")
            .upload(filePath, data.verificationFile);
          if (!uploadError) {
            // Update verification fields via edge function using service role
            await supabase.functions.invoke("initialize-profile", {
              body: {
                userId: newUser.id,
                role: data.role,
                fullName: data.fullName,
                verificationStatus: "pending",
                verificationDocUrl: filePath,
              },
            });
          }
        }
      }

      toast.success("تم إنشاء الحساب! يرجى التأكيد من بريدك الإلكتروني.");
      setVerifyEmail(data.email);
      setView("verify");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  if (view === "forgot") {
    return <ForgotPasswordPage onBack={() => setView("login")} />;
  }

  if (view === "verify") {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col items-center justify-center px-6">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-8">
          <span className="text-3xl">💧</span>
        </div>
        <div className="text-center w-full">
          <div className="text-5xl mb-4">📩</div>
          <h1 className="text-xl font-bold text-foreground mb-2">تحقق من بريدك الإلكتروني</h1>
          <p className="text-sm text-muted-foreground mb-1">
            أرسلنا رابط التأكيد إلى:
          </p>
          <p className="text-sm font-semibold text-foreground mb-6 break-all">{verifyEmail}</p>
          <p className="text-xs text-muted-foreground mb-8">
            افتح البريد الإلكتروني واضغط على الرابط لتفعيل حسابك، ثم عد لتسجيل الدخول.
          </p>
          <button
            onClick={() => setView("login")}
            className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm"
          >
            الذهاب لتسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  if (view === "login") {
    return (
      <LoginForm
        loading={loading}
        onSubmit={handleLogin}
        onSwitchToSignup={() => setView("signup")}
        onForgotPassword={() => setView("forgot")}
      />
    );
  }

  return (
    <SignupForm
      loading={loading}
      onSubmit={handleSignup}
      onSwitchToLogin={() => setView("login")}
    />
  );
}

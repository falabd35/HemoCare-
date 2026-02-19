import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("تم تسجيل الدخول بنجاح");
      // Role-based redirect is handled by AppRoutes via ProtectedRoute
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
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
      await signUp(data.email, data.password, data.fullName, data.role);
      const { data: { user: newUser } } = await supabase.auth.getUser();
      if (newUser) {
        const profileUpdate: Record<string, any> = {};
        if (data.role === "patient") {
          if (data.age) profileUpdate.age = parseInt(data.age);
          if (data.weight) profileUpdate.weight = parseFloat(data.weight);
          if (data.hemophiliaType) profileUpdate.hemophilia_type = data.hemophiliaType;
          if (data.hemophiliaSeverity) profileUpdate.hemophilia_severity = data.hemophiliaSeverity;
        }

        if (data.role === "doctor" && data.verificationFile) {
          const ext = data.verificationFile.name.split(".").pop();
          const filePath = `${newUser.id}/card.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from("verification-docs")
            .upload(filePath, data.verificationFile);
          if (!uploadError) {
            profileUpdate.verification_status = "pending";
            profileUpdate.verification_doc_url = filePath;
          }
        }

        if (Object.keys(profileUpdate).length > 0) {
          await supabase.from("profiles").update(profileUpdate).eq("user_id", newUser.id);
        }
      }
      toast.success("تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  if (isLogin) {
    return (
      <LoginForm
        loading={loading}
        onSubmit={handleLogin}
        onSwitchToSignup={() => setIsLogin(false)}
      />
    );
  }

  return (
    <SignupForm
      loading={loading}
      onSubmit={handleSignup}
      onSwitchToLogin={() => setIsLogin(true)}
    />
  );
}

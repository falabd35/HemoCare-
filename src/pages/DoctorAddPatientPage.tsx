import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Search, UserCheck, ChevronLeft } from "lucide-react";

export default function DoctorAddPatientPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [found, setFound] = useState<{ user_id: string; profile: any } | null>(null);
  const [adding, setAdding] = useState(false);

  const handleSearch = async () => {
    if (!email.trim()) {
      toast.error("أدخل البريد الإلكتروني للمريض");
      return;
    }
    setSearching(true);
    setFound(null);
    try {
      const { data, error } = await supabase.functions.invoke("find-patient-by-email", {
        body: { email: email.trim() },
      });
      if (error || data?.error) {
        toast.error(data?.error || "حدث خطأ في البحث");
      } else {
        setFound(data);
      }
    } catch {
      toast.error("حدث خطأ في البحث");
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async () => {
    if (!user || !found) return;
    setAdding(true);

    const { data: existing } = await supabase
      .from("patient_doctor")
      .select("id, status")
      .eq("doctor_id", user.id)
      .eq("patient_id", found.user_id)
      .maybeSingle();

    if (existing) {
      if (existing.status === "pending") {
        toast.error("تم إرسال طلب ربط لهذا المريض بالفعل، في انتظار موافقته");
      } else if (existing.status === "accepted") {
        toast.error("هذا المريض مضاف بالفعل إلى قائمتك");
      } else {
        toast.error("تم رفض طلب الربط من قبل هذا المريض سابقاً");
      }
      setAdding(false);
      return;
    }

    const { error } = await supabase.from("patient_doctor").insert({
      doctor_id: user.id,
      patient_id: found.user_id,
      is_active: false,
      case_status: "مستقر",
      status: "pending",
    });

    setAdding(false);
    if (error) {
      toast.error("حدث خطأ أثناء إضافة المريض");
    } else {
      toast.success("تم إرسال طلب الربط للمريض، في انتظار موافقته");
      navigate("/doctor/patients");
    }
  };

  return (
    <DoctorLayout showNav={false}>
      {/* Header */}
      <div className="bg-card px-5 py-4 flex items-center justify-between border-b border-border">
        <button onClick={() => navigate(-1)} className="text-muted-foreground">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-foreground">إضافة مريض</h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-5 space-y-4">
        <div className="bg-card rounded-2xl p-5 border border-border">
          <label className="block text-sm font-semibold text-foreground text-right mb-2">
            البريد الإلكتروني للمريض
          </label>
          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              disabled={searching}
              className="px-4 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold flex items-center gap-1 disabled:opacity-60"
            >
              <Search size={16} />
              {searching ? "..." : "بحث"}
            </button>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="example@email.com"
              className="flex-1 px-4 py-3 border border-border rounded-xl text-right text-sm focus:outline-none focus:border-primary bg-card text-foreground"
              dir="ltr"
            />
          </div>
        </div>

        {/* Result */}
        {found && (
          <div className="bg-card rounded-2xl p-5 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <UserCheck size={24} className="text-primary" />
              </div>
              <div className="text-right flex-1">
                <p className="font-bold text-foreground">{found.profile?.full_name || "—"}</p>
                {found.profile?.hemophilia_type && (
                  <p className="text-sm text-muted-foreground">
                    هيموفيليا {found.profile.hemophilia_type}
                    {found.profile.hemophilia_severity ? ` • ${found.profile.hemophilia_severity}` : ""}
                  </p>
                )}
                {found.profile?.age && (
                  <p className="text-xs text-muted-foreground">العمر: {found.profile.age} سنة</p>
                )}
              </div>
            </div>
            <button
              onClick={handleAdd}
              disabled={adding}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold text-sm disabled:opacity-60"
            >
              {adding ? "جاري الإرسال..." : "إرسال طلب ربط للمريض"}
            </button>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          سيتم ربط المريض بحسابك لتتمكن من متابعة حالته الصحية
        </p>
      </div>
    </DoctorLayout>
  );
}

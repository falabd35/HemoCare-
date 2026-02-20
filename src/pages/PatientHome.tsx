import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import MobileLayout from "@/components/layout/MobileLayout";
import BiosignalWidget from "@/components/BiosignalWidget";
import BiosignalChart from "@/components/BiosignalChart";
import { Syringe, Droplets, Activity, Stethoscope, MessageCircle, Building2, AlertTriangle, BookOpen, Watch, UserCheck, X, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const features = [
  { icon: Syringe, label: "تسجيل الجرعات", path: "/doses/add", color: "text-accent" },
  { icon: Droplets, label: "تسجيل النزيف", path: "/bleeding/add", color: "text-destructive" },
  { icon: Activity, label: "الأعراض اليومية", path: "/symptoms/add", color: "text-accent" },
  { icon: Stethoscope, label: "النشاط البدني", path: "/activity/add", color: "text-accent" },
  { icon: Watch, label: "الأجهزة القابلة للارتداء", path: "/wearable", color: "text-accent" },
  { icon: AlertTriangle, label: "معلومات الطوارئ", path: "/emergency", color: "text-destructive" },
  { icon: BookOpen, label: "معلومات الفاكتور", path: "/factor-info", color: "text-accent" },
  { icon: Building2, label: "المستشفيات", path: "/hospitals", color: "text-accent" },
  { icon: MessageCircle, label: "المساعد الذكي", path: "/chatbot", color: "text-accent" },
];

interface PendingRequest {
  id: string;
  doctor_id: string;
  doctor_name: string;
  doctor_title?: string;
  doctor_specialty?: string;
}

export default function PatientHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [responding, setResponding] = useState<string | null>(null);

  const fetchPendingRequests = async () => {
    if (!user) return;
    const { data: requests } = await supabase
      .from("patient_doctor")
      .select("id, doctor_id, status")
      .eq("patient_id", user.id)
      .eq("status", "pending");

    if (requests && requests.length > 0) {
      const doctorIds = requests.map((r) => r.doctor_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, specialty, professional_title")
        .in("user_id", doctorIds);

      const enriched = requests.map((r) => {
        const profile = profiles?.find((p) => p.user_id === r.doctor_id);
        const title = (profile as any)?.professional_title || "دكتور";
        return {
          id: r.id,
          doctor_id: r.doctor_id,
          doctor_name: profile?.full_name || "طبيب",
          doctor_title: title,
          doctor_specialty: profile?.specialty || undefined,
        };
      });
      setPendingRequests(enriched);
    } else {
      setPendingRequests([]);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, [user]);

  // Realtime: notify patient instantly when a doctor sends a link request
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`patient-doctor-requests-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "patient_doctor",
          filter: `patient_id=eq.${user.id}`,
        },
        async (payload) => {
          if (payload.new?.status === "pending") {
            // Fetch doctor name for the notification
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name, specialty, professional_title")
              .eq("user_id", payload.new.doctor_id)
              .single();

            const title = (profile as any)?.professional_title || "دكتور";
            const doctorName = profile?.full_name || "طبيب";
            toast(`📩 طلب ربط جديد من ${title}/ ${doctorName}`, {
              description: "يريد هذا الطبيب متابعة حالتك الصحية",
              duration: 6000,
            });
            fetchPendingRequests();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleRespond = async (requestId: string, accept: boolean) => {
    setResponding(requestId);
    const { error } = await supabase
      .from("patient_doctor")
      .update({
        status: accept ? "accepted" : "rejected",
        is_active: accept,
      })
      .eq("id", requestId);

    setResponding(null);
    if (error) {
      toast.error("حدث خطأ، حاول مرة أخرى");
    } else {
      toast.success(accept ? "تم قبول طلب الطبيب" : "تم رفض طلب الطبيب");
      fetchPendingRequests();
    }
  };

  return (
    <MobileLayout>
      <div className="bg-primary text-primary-foreground px-4 py-8 text-center">
        <h1 className="text-xl font-bold">مرحباً بك 👋</h1>
        <p className="text-sm opacity-80 mt-1">تابع صحتك بسهولة</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        {/* Pending Doctor Requests */}
        {pendingRequests.length > 0 && (
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-blue-50 border border-blue-200 rounded-2xl p-4"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <UserCheck size={20} className="text-primary" />
                  </div>
                  <div className="text-right flex-1">
                    <p className="font-bold text-gray-800 text-sm">طلب ربط من طبيب</p>
                    <p className="text-sm text-gray-700 font-semibold">{req.doctor_title}/ {req.doctor_name}</p>
                    {req.doctor_specialty && (
                      <p className="text-xs text-gray-500">{req.doctor_specialty}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      يريد هذا الطبيب متابعة حالتك الصحية. هل توافق؟
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRespond(req.id, false)}
                    disabled={responding === req.id}
                    className="flex-1 py-2 border border-red-300 text-red-600 rounded-xl text-sm font-semibold flex items-center justify-center gap-1 bg-white disabled:opacity-60"
                  >
                    <X size={14} />
                    رفض
                  </button>
                  <button
                    onClick={() => handleRespond(req.id, true)}
                    disabled={responding === req.id}
                    className="flex-1 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold flex items-center justify-center gap-1 disabled:opacity-60"
                  >
                    <Check size={14} />
                    قبول
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <BiosignalWidget />
        <BiosignalChart />
        <div className="grid grid-cols-2 gap-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.path}
                onClick={() => navigate(f.path)}
                className="bg-card rounded-xl p-5 flex flex-col items-center gap-3 border border-border hover:shadow-md transition-shadow animate-slide-up"
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Icon size={24} className={f.color} />
                </div>
                <span className="text-sm font-semibold text-foreground">{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Heart, Droplets, Activity, Watch } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

type LatestReading = {
  heart_rate: number | null;
  spo2: number | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  reading_time: string;
  device_name: string | null;
};

function PulsingDot({ color }: { color: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${color}`} />
      <span className={`relative inline-flex rounded-full h-2 w-2 ${color}`} />
    </span>
  );
}

function SignalCard({
  icon: Icon,
  label,
  value,
  unit,
  color,
  bgColor,
  animate,
  normal,
}: {
  icon: any;
  label: string;
  value: string;
  unit: string;
  color: string;
  bgColor: string;
  animate?: boolean;
  normal?: boolean | null;
}) {
  return (
    <div className={`relative flex flex-col items-center justify-center rounded-2xl p-4 border border-border bg-card overflow-hidden transition-all duration-300 ${animate ? "shadow-md" : ""}`}>
      {/* Background glow */}
      {animate && normal === false && (
        <div className="absolute inset-0 bg-destructive/5 animate-pulse rounded-2xl" />
      )}

      <div className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center mb-2 relative`}>
        <Icon
          size={20}
          className={`${color} ${animate ? "animate-[pulse_1.5s_ease-in-out_infinite]" : ""}`}
        />
        {animate && <PulsingDot color={normal === false ? "bg-destructive" : "bg-green-400"} />}
      </div>

      <p className={`text-xl font-bold tabular-nums transition-all duration-500 ${color} ${animate ? "scale-105" : ""}`}>
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground mt-0.5">{unit}</p>
      <p className="text-[10px] font-medium text-foreground mt-1 opacity-70">{label}</p>
    </div>
  );
}

export default function BiosignalWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reading, setReading] = useState<LatestReading | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("biosignal_readings" as any)
        .select("heart_rate, spo2, systolic_bp, diastolic_bp, reading_time, device_name")
        .eq("user_id", user.id)
        .order("reading_time", { ascending: false })
        .limit(1)
        .single();
      if (data) setReading(data as unknown as LatestReading);
      setLoading(false);
    };
    fetch();
  }, [user]);

  if (loading) return null;

  // No readings yet — show CTA
  if (!reading) {
    return (
      <button
        onClick={() => navigate("/wearable")}
        className="w-full bg-card border border-border rounded-2xl p-4 flex items-center gap-3 animate-fade-in"
      >
        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
          <Watch size={22} className="text-accent" />
        </div>
        <div className="text-right flex-1">
          <p className="text-sm font-bold text-foreground">ربط جهاز قابل للارتداء</p>
          <p className="text-xs text-muted-foreground mt-0.5">اعرض نبضك وأكسجينك وضغطك في الوقت الفعلي</p>
        </div>
        <span className="text-accent text-xs font-semibold">ربط</span>
      </button>
    );
  }

  const hrOk = reading.heart_rate ? reading.heart_rate >= 50 && reading.heart_rate <= 120 : null;
  const spo2Ok = reading.spo2 ? reading.spo2 >= 92 : null;
  const bpOk = reading.systolic_bp ? reading.systolic_bp >= 90 && reading.systolic_bp <= 140 : null;

  const timeAgo = formatDistanceToNow(new Date(reading.reading_time), { addSuffix: true, locale: ar });

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <button onClick={() => navigate("/wearable")} className="text-xs text-accent font-semibold">
          عرض الكل
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
          <Activity size={14} className="text-primary" />
          <h3 className="text-sm font-bold text-foreground">القراءات الحيوية</h3>
        </div>
      </div>

      {/* Signal Cards */}
      <div className="grid grid-cols-3 gap-2">
        <SignalCard
          icon={Heart}
          label="النبض"
          value={reading.heart_rate ? String(reading.heart_rate) : "--"}
          unit="نبضة/د"
          color="text-destructive"
          bgColor="bg-destructive/10"
          animate={!!reading.heart_rate}
          normal={hrOk}
        />
        <SignalCard
          icon={Droplets}
          label="SpO2"
          value={reading.spo2 ? `${reading.spo2}%` : "--"}
          unit="تشبع الأكسجين"
          color="text-accent"
          bgColor="bg-accent/10"
          animate={!!reading.spo2}
          normal={spo2Ok}
        />
        <SignalCard
          icon={Activity}
          label="الضغط"
          value={
            reading.systolic_bp && reading.diastolic_bp
              ? `${reading.systolic_bp}/${reading.diastolic_bp}`
              : "--"
          }
          unit="mmHg"
          color="text-primary"
          bgColor="bg-primary/10"
          animate={!!reading.systolic_bp}
          normal={bpOk}
        />
      </div>

      {/* Abnormal warning */}
      {(hrOk === false || spo2Ok === false || bpOk === false) && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2 flex items-center gap-2 animate-fade-in">
          <span className="text-destructive text-lg">⚠️</span>
          <p className="text-xs text-destructive font-semibold">بعض القراءات خارج النطاق الطبيعي</p>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useBLEContext } from "@/contexts/BLEContext";
import { Heart, Droplets, Activity, Watch, Wifi } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";

const AUTO_SAVE_INTERVAL_MS = 60_000;

type LatestReading = {
  heart_rate: number | null;
  spo2: number | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  reading_time: string;
  device_name: string | null;
};

const NORMAL = {
  hr: { min: 50, max: 120 },
  spo2: { min: 92 },
  sys: { min: 90, max: 140 },
};

function isHrOk(v: number | null) { return v ? v >= NORMAL.hr.min && v <= NORMAL.hr.max : null; }
function isSpo2Ok(v: number | null) { return v ? v >= NORMAL.spo2.min : null; }
function isBpOk(v: number | null) { return v ? v >= NORMAL.sys.min && v <= NORMAL.sys.max : null; }

// Pulsing live indicator dot
function LiveDot({ ok }: { ok: boolean | null }) {
  const color = ok === false ? "bg-destructive" : "bg-accent";
  return (
    <span className="relative flex h-2 w-2 absolute -top-0.5 -right-0.5">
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
  live,
  ok,
}: {
  icon: any;
  label: string;
  value: string;
  unit: string;
  color: string;
  bgColor: string;
  live?: boolean;
  ok?: boolean | null;
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl p-3 border bg-card overflow-hidden transition-all duration-300
        ${live && ok === false ? "border-destructive/40 shadow-sm" : "border-border"}
        ${live ? "shadow-sm" : ""}
      `}
    >
      {live && ok === false && (
        <div className="absolute inset-0 bg-destructive/5 animate-pulse rounded-2xl pointer-events-none" />
      )}

      <div className={`w-9 h-9 rounded-full ${bgColor} flex items-center justify-center mb-2 relative`}>
        <Icon
          size={18}
          className={`${color} ${live ? "animate-[pulse_1.8s_ease-in-out_infinite]" : ""}`}
        />
        {live && <LiveDot ok={ok ?? null} />}
      </div>

      <p
        className={`text-lg font-bold tabular-nums transition-all duration-500 ${color}`}
        key={value}
      >
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight text-center">{unit}</p>
      <p className="text-[10px] font-medium text-foreground mt-1 opacity-60">{label}</p>
    </div>
  );
}

export default function BiosignalWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { status, signals, connectedDevice } = useBLEContext();
  const isConnected = status === "connected";

  // DB latest reading (shown when disconnected)
  const [dbReading, setDbReading] = useState<LatestReading | null>(null);
  const [dbLoading, setDbLoading] = useState(true);

  // Animated value state — updates every second from BLE signals
  const [liveValues, setLiveValues] = useState({ hr: null as number | null, spo2: null as number | null, sys: null as number | null, dia: null as number | null });
  const tickRef = useRef<ReturnType<typeof setInterval>>();
  const autoSaveRef = useRef<ReturnType<typeof setInterval>>();
  const lastSaveRef = useRef<number>(0);

  // Load DB reading on mount (fallback when not connected)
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
      if (data) setDbReading(data as unknown as LatestReading);
      setDbLoading(false);
    };
    fetch();
  }, [user]);

  // Auto-save readings to DB every 60 seconds when BLE is connected
  const saveReadings = useCallback(async () => {
    if (!user) return;
    const hasAny = signals.heartRate || signals.spo2 || signals.systolicBp;
    if (!hasAny) return;
    // Debounce: skip if we saved less than 55 seconds ago (protects against double-mount)
    if (Date.now() - lastSaveRef.current < 55_000) return;
    lastSaveRef.current = Date.now();
    try {
      const { error } = await supabase.from("biosignal_readings" as any).insert({
        user_id: user.id,
        device_name: connectedDevice?.name || "غير معروف",
        heart_rate: signals.heartRate,
        spo2: signals.spo2,
        systolic_bp: signals.systolicBp,
        diastolic_bp: signals.diastolicBp,
        auto_logged: true,
      } as any);
      if (!error) toast.success("تم حفظ القراءات تلقائياً", { duration: 2500 });
    } catch { /* silent */ }
  }, [user, signals, connectedDevice]);

  useEffect(() => {
    if (isConnected) {
      autoSaveRef.current = setInterval(saveReadings, AUTO_SAVE_INTERVAL_MS);
    } else {
      clearInterval(autoSaveRef.current);
    }
    return () => clearInterval(autoSaveRef.current);
  }, [isConnected, saveReadings]);

  // Tick every second while BLE is connected to refresh displayed values
  useEffect(() => {
    if (isConnected) {
      const update = () => {
        setLiveValues({
          hr: signals.heartRate,
          spo2: signals.spo2,
          sys: signals.systolicBp,
          dia: signals.diastolicBp,
        });
      };
      update(); // immediate first tick
      tickRef.current = setInterval(update, 1000);
    } else {
      clearInterval(tickRef.current);
      setLiveValues({ hr: null, spo2: null, sys: null, dia: null });
    }
    return () => clearInterval(tickRef.current);
  }, [isConnected, signals]);

  if (dbLoading && !isConnected) return null;

  // ── Live mode: BLE connected ──────────────────────────────────────────────
  if (isConnected) {
    const hrOk = isHrOk(liveValues.hr);
    const spo2Ok = isSpo2Ok(liveValues.spo2);
    const bpOk = isBpOk(liveValues.sys);
    const anyAbnormal = hrOk === false || spo2Ok === false || bpOk === false;

    return (
      <div className="space-y-3 animate-fade-in">
        {/* Header with live badge */}
        <div className="flex items-center justify-between px-1">
          <button onClick={() => navigate("/wearable")} className="text-xs text-accent font-semibold">
            عرض الكل
          </button>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 bg-accent/10 text-accent text-[10px] font-bold px-2 py-0.5 rounded-full">
              <Wifi size={10} />
              مباشر
            </span>
            <span className="text-xs text-muted-foreground truncate max-w-[100px]">{connectedDevice?.name}</span>
            <Activity size={14} className="text-primary" />
            <h3 className="text-sm font-bold text-foreground">القراءات الحيوية</h3>
          </div>
        </div>

        {/* Live signal cards */}
        <div className="grid grid-cols-3 gap-2">
          <SignalCard icon={Heart} label="النبض" value={liveValues.hr ? String(liveValues.hr) : "--"} unit="نبضة/د" color="text-destructive" bgColor="bg-destructive/10" live ok={hrOk} />
          <SignalCard icon={Droplets} label="SpO2" value={liveValues.spo2 ? `${liveValues.spo2}%` : "--"} unit="أكسجين الدم" color="text-accent" bgColor="bg-accent/10" live ok={spo2Ok} />
          <SignalCard icon={Activity} label="الضغط" value={liveValues.sys && liveValues.dia ? `${liveValues.sys}/${liveValues.dia}` : "--"} unit="mmHg" color="text-primary" bgColor="bg-primary/10" live ok={bpOk} />
        </div>

        {anyAbnormal && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2 flex items-center gap-2 animate-fade-in">
            <span className="text-destructive text-base">⚠️</span>
            <p className="text-xs text-destructive font-semibold">قراءات خارج النطاق الطبيعي</p>
          </div>
        )}
      </div>
    );
  }

  // ── Offline mode: show latest DB reading ──────────────────────────────────
  if (!dbReading) {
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

  const hrOk = isHrOk(dbReading.heart_rate);
  const spo2Ok = isSpo2Ok(dbReading.spo2);
  const bpOk = isBpOk(dbReading.systolic_bp);
  const timeAgo = formatDistanceToNow(new Date(dbReading.reading_time), { addSuffix: true, locale: ar });

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex items-center justify-between px-1">
        <button onClick={() => navigate("/wearable")} className="text-xs text-accent font-semibold">عرض الكل</button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
          <Activity size={14} className="text-primary" />
          <h3 className="text-sm font-bold text-foreground">القراءات الحيوية</h3>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <SignalCard icon={Heart} label="النبض" value={dbReading.heart_rate ? String(dbReading.heart_rate) : "--"} unit="نبضة/د" color="text-destructive" bgColor="bg-destructive/10" ok={hrOk} />
        <SignalCard icon={Droplets} label="SpO2" value={dbReading.spo2 ? `${dbReading.spo2}%` : "--"} unit="أكسجين الدم" color="text-accent" bgColor="bg-accent/10" ok={spo2Ok} />
        <SignalCard icon={Activity} label="الضغط" value={dbReading.systolic_bp && dbReading.diastolic_bp ? `${dbReading.systolic_bp}/${dbReading.diastolic_bp}` : "--"} unit="mmHg" color="text-primary" bgColor="bg-primary/10" ok={bpOk} />
      </div>
      {(hrOk === false || spo2Ok === false || bpOk === false) && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2 flex items-center gap-2">
          <span className="text-destructive text-base">⚠️</span>
          <p className="text-xs text-destructive font-semibold">بعض القراءات خارج النطاق الطبيعي</p>
        </div>
      )}
    </div>
  );
}

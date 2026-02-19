import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useBLE, BLEDevice } from "@/hooks/useBLE";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Bluetooth, BluetoothSearching, Heart, Droplets, Activity, Save, Loader2, Wifi, WifiOff, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const NORMAL_RANGES = {
  heartRate: { min: 50, max: 120, label: "النبض" },
  spo2: { min: 92, max: 100, label: "SpO2" },
  systolicBp: { min: 90, max: 140, label: "الضغط الانقباضي" },
  diastolicBp: { min: 60, max: 90, label: "الضغط الانبساطي" },
};

function getAlerts(signals: { heartRate?: number | null; spo2?: number | null; systolicBp?: number | null; diastolicBp?: number | null }) {
  const alerts: string[] = [];
  if (signals.heartRate && (signals.heartRate < NORMAL_RANGES.heartRate.min || signals.heartRate > NORMAL_RANGES.heartRate.max))
    alerts.push(`${NORMAL_RANGES.heartRate.label}: ${signals.heartRate} (الطبيعي ${NORMAL_RANGES.heartRate.min}-${NORMAL_RANGES.heartRate.max})`);
  if (signals.spo2 && signals.spo2 < NORMAL_RANGES.spo2.min)
    alerts.push(`${NORMAL_RANGES.spo2.label}: ${signals.spo2}% (الطبيعي ≥${NORMAL_RANGES.spo2.min}%)`);
  if (signals.systolicBp && (signals.systolicBp < NORMAL_RANGES.systolicBp.min || signals.systolicBp > NORMAL_RANGES.systolicBp.max))
    alerts.push(`${NORMAL_RANGES.systolicBp.label}: ${signals.systolicBp} (الطبيعي ${NORMAL_RANGES.systolicBp.min}-${NORMAL_RANGES.systolicBp.max})`);
  if (signals.diastolicBp && (signals.diastolicBp < NORMAL_RANGES.diastolicBp.min || signals.diastolicBp > NORMAL_RANGES.diastolicBp.max))
    alerts.push(`${NORMAL_RANGES.diastolicBp.label}: ${signals.diastolicBp} (الطبيعي ${NORMAL_RANGES.diastolicBp.min}-${NORMAL_RANGES.diastolicBp.max})`);
  return alerts;
}

export default function WearablePage() {
  const { user } = useAuth();
  const { status, devices, connectedDevice, signals, error, scan, stopScan, connectDevice, disconnect } = useBLE();
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasAnyReading = signals.heartRate || signals.spo2 || signals.systolicBp;

  const saveReadings = useCallback(async () => {
    if (!user || !hasAnyReading) return;
    setSaving(true);
    try {
      const { error: err } = await supabase.from("biosignal_readings" as any).insert({
        user_id: user.id,
        device_name: connectedDevice?.name || "غير معروف",
        heart_rate: signals.heartRate,
        spo2: signals.spo2,
        systolic_bp: signals.systolicBp,
        diastolic_bp: signals.diastolicBp,
        auto_logged: true,
      } as any);
      if (err) throw err;
      toast.success("تم حفظ القراءات تلقائياً");
    } catch (e: any) {
      toast.error("فشل حفظ القراءات");
    } finally {
      setSaving(false);
    }
  }, [user, signals, connectedDevice, hasAnyReading]);

  // Auto-save every 60 seconds when connected
  useEffect(() => {
    if (status === "connected" && autoSave && hasAnyReading) {
      intervalRef.current = setInterval(() => {
        saveReadings();
      }, 60_000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status, autoSave, hasAnyReading, saveReadings]);

  // Alert on abnormal readings
  const alerts = status === "connected" ? getAlerts(signals) : [];
  const prevAlertCountRef = useRef(0);
  useEffect(() => {
    if (alerts.length > 0 && alerts.length !== prevAlertCountRef.current) {
      toast.warning("⚠️ قراءات خارج النطاق الطبيعي!", { duration: 5000 });
    }
    prevAlertCountRef.current = alerts.length;
  }, [alerts.length]);

  const statusLabel: Record<string, string> = {
    idle: "غير متصل",
    scanning: "جاري البحث...",
    connecting: "جاري الاتصال...",
    connected: "متصل",
    error: "خطأ",
  };

  return (
    <MobileLayout showNav={false}>
      <PageHeader title="الأجهزة القابلة للارتداء" />
      <div className="px-4 py-4 space-y-4">

        {/* Status Card */}
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {status === "connected" ? (
                <Wifi size={20} className="text-accent" />
              ) : (
                <WifiOff size={20} className="text-muted-foreground" />
              )}
              <span className="font-semibold text-sm">{statusLabel[status]}</span>
            </div>
            {connectedDevice && (
              <span className="text-xs text-muted-foreground">{connectedDevice.name}</span>
            )}
          </div>

          {error && (
            <p className="text-xs text-destructive mb-3 bg-destructive/10 rounded-lg p-2">{error}</p>
          )}

          <div className="flex gap-2">
            {status === "connected" ? (
              <button
                onClick={disconnect}
                className="flex-1 py-2.5 bg-destructive/10 text-destructive rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
              >
                <WifiOff size={16} /> قطع الاتصال
              </button>
            ) : (
              <button
                onClick={status === "scanning" ? stopScan : scan}
                disabled={status === "connecting"}
                className="flex-1 py-2.5 bg-accent text-accent-foreground rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {status === "scanning" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> إيقاف البحث
                  </>
                ) : (
                  <>
                    <BluetoothSearching size={16} /> بحث عن الأجهزة
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Found Devices List */}
        {devices.length > 0 && status !== "connected" && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">الأجهزة المتاحة</h3>
            {devices.map((device: BLEDevice) => (
              <button
                key={device.deviceId}
                onClick={() => connectDevice(device)}
                disabled={status === "connecting"}
                className="w-full bg-card rounded-xl p-3 border border-border flex items-center justify-between disabled:opacity-50"
              >
                <span className="text-accent text-sm">اتصال</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{device.name}</span>
                  <Bluetooth size={16} className="text-accent" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Live Readings */}
        {status === "connected" && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">القراءات الحية</h3>

            {/* Abnormal readings alert */}
            {alerts.length > 0 && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 space-y-1">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle size={16} className="text-destructive" />
                  <span className="text-sm font-semibold text-destructive">تنبيه: قراءات غير طبيعية</span>
                </div>
                {alerts.map((a, i) => (
                  <p key={i} className="text-xs text-destructive/80 pr-6">• {a}</p>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {/* Heart Rate */}
              <div className="bg-card rounded-xl p-4 border border-border text-center">
                <Heart size={24} className="mx-auto mb-2 text-destructive" />
                <p className="text-2xl font-bold text-foreground">
                  {signals.heartRate ?? "--"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">نبضة/دقيقة</p>
              </div>

              {/* SpO2 */}
              <div className="bg-card rounded-xl p-4 border border-border text-center">
                <Droplets size={24} className="mx-auto mb-2 text-accent" />
                <p className="text-2xl font-bold text-foreground">
                  {signals.spo2 ? `${signals.spo2}%` : "--"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">SpO2</p>
              </div>

              {/* Blood Pressure */}
              <div className="bg-card rounded-xl p-4 border border-border text-center col-span-2">
                <Activity size={24} className="mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-foreground">
                  {signals.systolicBp && signals.diastolicBp
                    ? `${signals.systolicBp}/${signals.diastolicBp}`
                    : "--/--"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">ضغط الدم (mmHg)</p>
              </div>
            </div>

            {/* Auto-save toggle */}
            <div className="flex items-center justify-between bg-card rounded-xl p-3 border border-border">
              <span className="text-sm font-medium text-foreground">حفظ تلقائي كل دقيقة</span>
              <button
                onClick={() => setAutoSave(!autoSave)}
                className={`w-11 h-6 rounded-full transition-colors ${autoSave ? "bg-accent" : "bg-muted"} relative`}
              >
                <span className={`block w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${autoSave ? "right-1" : "right-6"}`} />
              </button>
            </div>

            {/* Save Button */}
            <button
              onClick={saveReadings}
              disabled={saving || !hasAnyReading}
              className="w-full py-3 bg-accent text-accent-foreground rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              حفظ يدوي
            </button>
          </div>
        )}

        {/* Info */}
        <div className="bg-secondary/50 rounded-xl p-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {typeof (navigator as any).bluetooth !== "undefined"
            ? "✅ متصفحك يدعم Bluetooth — اضغط \"بحث عن الأجهزة\" لاختيار أي جهاز BLE قريب (Huawei، Samsung، Xiaomi وغيرها)."
            : "ℹ️ يدعم التطبيق جميع أجهزة BLE بما فيها ساعات Huawei. للاتصال بجهاز حقيقي، استخدم Chrome أو Edge على Android/سطح المكتب، أو ثبّت التطبيق على هاتفك."}
            {" "}عند تفعيل الحفظ التلقائي، يتم تسجيل القراءات كل دقيقة تلقائياً.
          </p>
        </div>
      </div>
    </MobileLayout>
  );
}

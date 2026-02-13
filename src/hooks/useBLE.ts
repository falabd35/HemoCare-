import { useState, useCallback, useRef } from "react";

// Standard BLE GATT Service UUIDs for health devices
const HEART_RATE_SERVICE = "0000180d-0000-1000-8000-00805f9b34fb";
const HEART_RATE_MEASUREMENT = "00002a37-0000-1000-8000-00805f9b34fb";
const BLOOD_PRESSURE_SERVICE = "00001810-0000-1000-8000-00805f9b34fb";
const BLOOD_PRESSURE_MEASUREMENT = "00002a35-0000-1000-8000-00805f9b34fb";
const PULSE_OXIMETER_SERVICE = "00001822-0000-1000-8000-00805f9b34fb";
const SPO2_MEASUREMENT = "00002a5e-0000-1000-8000-00805f9b34fb";

export interface BioSignals {
  heartRate: number | null;
  spo2: number | null;
  systolicBp: number | null;
  diastolicBp: number | null;
}

export interface BLEDevice {
  deviceId: string;
  name: string;
}

type BLEStatus = "idle" | "scanning" | "connecting" | "connected" | "error";

let BleClient: any = null;

async function getBleClient() {
  if (BleClient) return BleClient;
  try {
    const mod = await import("@capacitor-community/bluetooth-le");
    BleClient = mod.BleClient;
    return BleClient;
  } catch {
    return null;
  }
}

export function useBLE() {
  const [status, setStatus] = useState<BLEStatus>("idle");
  const [devices, setDevices] = useState<BLEDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BLEDevice | null>(null);
  const [signals, setSignals] = useState<BioSignals>({
    heartRate: null,
    spo2: null,
    systolicBp: null,
    diastolicBp: null,
  });
  const [error, setError] = useState<string | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const isNativePlatform = useCallback(() => {
    // Check if running on Capacitor native
    return typeof (window as any)?.Capacitor !== "undefined" &&
      (window as any)?.Capacitor?.isNativePlatform?.();
  }, []);

  const initialize = useCallback(async () => {
    const client = await getBleClient();
    if (!client) {
      setError("Bluetooth غير متاح - يرجى استخدام التطبيق على الهاتف");
      return false;
    }
    try {
      await client.initialize({ androidNeverForLocation: true });
      return true;
    } catch (e: any) {
      setError(e.message || "فشل تهيئة البلوتوث");
      return false;
    }
  }, []);

  const scan = useCallback(async () => {
    setError(null);
    setDevices([]);
    setStatus("scanning");

    const client = await getBleClient();
    if (!client) {
      // Simulation mode for web preview
      setDevices([
        { deviceId: "sim-001", name: "Smart Band Pro (محاكاة)" },
        { deviceId: "sim-002", name: "Health Watch X1 (محاكاة)" },
      ]);
      setStatus("idle");
      return;
    }

    try {
      const ok = await initialize();
      if (!ok) { setStatus("error"); return; }

      const found: BLEDevice[] = [];
      await client.requestLEScan(
        {
          services: [HEART_RATE_SERVICE, BLOOD_PRESSURE_SERVICE, PULSE_OXIMETER_SERVICE],
          allowDuplicates: false,
        },
        (result: any) => {
          const name = result.localName || result.device?.name || "جهاز غير معروف";
          const deviceId = result.device?.deviceId;
          if (deviceId && !found.find((d) => d.deviceId === deviceId)) {
            found.push({ deviceId, name });
            setDevices([...found]);
          }
        }
      );

      scanTimeoutRef.current = setTimeout(async () => {
        try { await client.stopLEScan(); } catch {}
        setStatus("idle");
      }, 10000);
    } catch (e: any) {
      setError(e.message || "فشل البحث عن الأجهزة");
      setStatus("error");
    }
  }, [initialize]);

  const stopScan = useCallback(async () => {
    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    const client = await getBleClient();
    if (client) {
      try { await client.stopLEScan(); } catch {}
    }
    setStatus("idle");
  }, []);

  const connectDevice = useCallback(async (device: BLEDevice) => {
    setError(null);
    setStatus("connecting");

    const client = await getBleClient();

    // Simulation mode
    if (!client || device.deviceId.startsWith("sim-")) {
      setConnectedDevice(device);
      setStatus("connected");
      // Generate simulated readings
      const simulateReading = () => {
        setSignals({
          heartRate: 60 + Math.floor(Math.random() * 40),
          spo2: 94 + Math.floor(Math.random() * 6),
          systolicBp: 110 + Math.floor(Math.random() * 30),
          diastolicBp: 65 + Math.floor(Math.random() * 20),
        });
      };
      simulateReading();
      const interval = setInterval(simulateReading, 5000);
      (window as any).__bleSimInterval = interval;
      return;
    }

    try {
      await client.connect(device.deviceId, (disconnectedId: string) => {
        if (disconnectedId === device.deviceId) {
          setConnectedDevice(null);
          setStatus("idle");
          setSignals({ heartRate: null, spo2: null, systolicBp: null, diastolicBp: null });
        }
      });

      setConnectedDevice(device);
      setStatus("connected");

      // Subscribe to Heart Rate
      try {
        await client.startNotifications(device.deviceId, HEART_RATE_SERVICE, HEART_RATE_MEASUREMENT,
          (value: DataView) => {
            const flags = value.getUint8(0);
            const hr = flags & 0x01 ? value.getUint16(1, true) : value.getUint8(1);
            setSignals((prev) => ({ ...prev, heartRate: hr }));
          }
        );
      } catch {}

      // Subscribe to Blood Pressure
      try {
        await client.startNotifications(device.deviceId, BLOOD_PRESSURE_SERVICE, BLOOD_PRESSURE_MEASUREMENT,
          (value: DataView) => {
            const systolic = value.getUint16(1, true);
            const diastolic = value.getUint16(3, true);
            setSignals((prev) => ({ ...prev, systolicBp: systolic, diastolicBp: diastolic }));
          }
        );
      } catch {}

      // Subscribe to SpO2
      try {
        await client.startNotifications(device.deviceId, PULSE_OXIMETER_SERVICE, SPO2_MEASUREMENT,
          (value: DataView) => {
            const spo2 = value.getUint8(1);
            setSignals((prev) => ({ ...prev, spo2 }));
          }
        );
      } catch {}
    } catch (e: any) {
      setError(e.message || "فشل الاتصال بالجهاز");
      setStatus("error");
    }
  }, []);

  const disconnect = useCallback(async () => {
    // Clear simulation interval
    if ((window as any).__bleSimInterval) {
      clearInterval((window as any).__bleSimInterval);
      delete (window as any).__bleSimInterval;
    }

    if (connectedDevice) {
      const client = await getBleClient();
      if (client && !connectedDevice.deviceId.startsWith("sim-")) {
        try { await client.disconnect(connectedDevice.deviceId); } catch {}
      }
    }
    setConnectedDevice(null);
    setSignals({ heartRate: null, spo2: null, systolicBp: null, diastolicBp: null });
    setStatus("idle");
  }, [connectedDevice]);

  return {
    status,
    devices,
    connectedDevice,
    signals,
    error,
    isNativePlatform,
    scan,
    stopScan,
    connectDevice,
    disconnect,
  };
}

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

function isNative() {
  return typeof (window as any)?.Capacitor !== "undefined" &&
    (window as any)?.Capacitor?.isNativePlatform?.() === true;
}

async function getBleClient() {
  if (!isNative()) return null;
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
      // Simulation mode for web preview — stagger device discovery
      const simDevices: BLEDevice[] = [
        { deviceId: "sim-001", name: "Mi Band 8 Pro" },
        { deviceId: "sim-002", name: "Galaxy Watch 6" },
        { deviceId: "sim-003", name: "Pulse Oximeter X1" },
      ];
      let i = 0;
      const discoveryInterval = setInterval(() => {
        if (i >= simDevices.length) {
          clearInterval(discoveryInterval);
          setStatus("idle");
          return;
        }
        const device = simDevices[i];
        i++;
        setDevices((prev) => [...prev, device]);
      }, 800);
      (window as any).__bleScanInterval = discoveryInterval;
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
    if ((window as any).__bleScanInterval) {
      clearInterval((window as any).__bleScanInterval);
      delete (window as any).__bleScanInterval;
    }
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

    // Simulation mode — realistic gradual changes
    if (!client || device.deviceId.startsWith("sim-")) {
      // Simulate connection delay
      await new Promise((r) => setTimeout(r, 1500));
      setConnectedDevice(device);
      setStatus("connected");

      // Base values with small drift for realism
      const base = { hr: 72, spo2: 97, sys: 120, dia: 78 };
      let step = 0;

      const simulateReading = () => {
        step++;
        // Gradual drift with occasional spikes
        const drift = (range: number) => Math.round((Math.random() - 0.5) * range);
        const spike = step % 12 === 0; // occasional abnormal reading

        const hr = spike
          ? base.hr + 45 + drift(10) // tachycardia spike
          : Math.max(50, Math.min(110, base.hr + drift(8)));
        const spo2 = spike
          ? 88 + drift(2) // low SpO2 spike
          : Math.max(93, Math.min(100, base.spo2 + drift(2)));
        const sys = Math.max(95, Math.min(155, base.sys + drift(10)));
        const dia = Math.max(60, Math.min(95, base.dia + drift(6)));

        // Update base slowly toward current for natural drift
        base.hr += Math.round((hr - base.hr) * 0.1);
        base.spo2 += Math.round((spo2 - base.spo2) * 0.1);
        base.sys += Math.round((sys - base.sys) * 0.1);
        base.dia += Math.round((dia - base.dia) * 0.1);

        setSignals({ heartRate: hr, spo2, systolicBp: sys, diastolicBp: dia });
      };

      simulateReading();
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

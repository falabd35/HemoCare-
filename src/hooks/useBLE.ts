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
  nativeDevice?: any; // Web Bluetooth BluetoothDevice reference
}

type BLEStatus = "idle" | "scanning" | "connecting" | "connected" | "error";

// Known Huawei / Honor proprietary service UUIDs (best-effort)
const HUAWEI_SERVICE_UUIDS = [
  "0000fee0-0000-1000-8000-00805f9b34fb",
  "0000fee1-0000-1000-8000-00805f9b34fb",
  "0000fee7-0000-1000-8000-00805f9b34fb",
  "6e400001-b5a3-f393-e0a9-e50e24dcca9e", // Nordic UART (some Huawei bands)
];

let BleClient: any = null;

function isNative() {
  return (
    typeof (window as any)?.Capacitor !== "undefined" &&
    (window as any)?.Capacitor?.isNativePlatform?.() === true
  );
}

function hasWebBluetooth(): boolean {
  return !isNative() && "bluetooth" in navigator;
}

async function getCapacitorBleClient() {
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
  const [hasStandardServices, setHasStandardServices] = useState<boolean | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const webBtCharacteristicsRef = useRef<any[]>([]);

  const isNativePlatform = useCallback(() => isNative(), []);

  // ── Capacitor BLE initialize ──────────────────────────────────────────────
  const initializeCapacitor = useCallback(async () => {
    const client = await getCapacitorBleClient();
    if (!client) return false;
    try {
      await client.initialize({ androidNeverForLocation: true });
      return true;
    } catch (e: any) {
      setError(e.message || "فشل تهيئة البلوتوث");
      return false;
    }
  }, []);

  // ── Scan ──────────────────────────────────────────────────────────────────
  const scan = useCallback(async () => {
    setError(null);
    setDevices([]);

    // Native Capacitor path
    if (isNative()) {
      setStatus("scanning");
      const client = await getCapacitorBleClient();
      if (!client) {
        setError("فشل تحميل مكتبة البلوتوث");
        setStatus("error");
        return;
      }
      try {
        const ok = await initializeCapacitor();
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
      return;
    }

    // Web Bluetooth path
    if (hasWebBluetooth()) {
      setStatus("scanning");
      try {
        const device: any = await (navigator as any).bluetooth.requestDevice({
          // acceptAllDevices allows proprietary watches (Huawei, Xiaomi, Samsung, etc.)
          // that don't advertise standard GATT service UUIDs
          acceptAllDevices: true,
          optionalServices: [HEART_RATE_SERVICE, BLOOD_PRESSURE_SERVICE, PULSE_OXIMETER_SERVICE],
        });
        const bleDevice: BLEDevice = {
          deviceId: device.id,
          name: device.name || "جهاز غير معروف",
          nativeDevice: device,
        };
        setDevices([bleDevice]);
        setStatus("idle");
      } catch (e: any) {
        if (e.name === "NotFoundError" || e.name === "AbortError") {
          // User cancelled the picker — not an error
          setStatus("idle");
        } else {
          setError(e.message || "فشل البحث عن الأجهزة");
          setStatus("error");
        }
      }
      return;
    }

    // Simulation fallback (non-native, no Web Bluetooth)
    setStatus("scanning");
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
      setDevices((prev) => [...prev, simDevices[i++]]);
    }, 800);
    (window as any).__bleScanInterval = discoveryInterval;
  }, [initializeCapacitor]);

  const stopScan = useCallback(async () => {
    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    if ((window as any).__bleScanInterval) {
      clearInterval((window as any).__bleScanInterval);
      delete (window as any).__bleScanInterval;
    }
    const client = await getCapacitorBleClient();
    if (client) {
      try { await client.stopLEScan(); } catch {}
    }
    setStatus("idle");
  }, []);

  // ── Connect ───────────────────────────────────────────────────────────────
  const connectDevice = useCallback(async (device: BLEDevice) => {
    setError(null);
    setStatus("connecting");

    // ── Simulation ──
    if (device.deviceId.startsWith("sim-")) {
      await new Promise((r) => setTimeout(r, 1500));
      setConnectedDevice(device);
      setStatus("connected");

      const base = { hr: 72, spo2: 97, sys: 120, dia: 78 };
      let step = 0;
      const simulateReading = () => {
        step++;
        const drift = (range: number) => Math.round((Math.random() - 0.5) * range);
        const spike = step % 12 === 0;
        const hr = spike ? base.hr + 45 + drift(10) : Math.max(50, Math.min(110, base.hr + drift(8)));
        const spo2 = spike ? 88 + drift(2) : Math.max(93, Math.min(100, base.spo2 + drift(2)));
        const sys = Math.max(95, Math.min(155, base.sys + drift(10)));
        const dia = Math.max(60, Math.min(95, base.dia + drift(6)));
        base.hr += Math.round((hr - base.hr) * 0.1);
        base.spo2 += Math.round((spo2 - base.spo2) * 0.1);
        base.sys += Math.round((sys - base.sys) * 0.1);
        base.dia += Math.round((dia - base.dia) * 0.1);
        setSignals({ heartRate: hr, spo2, systolicBp: sys, diastolicBp: dia });
      };
      simulateReading();
      const simInterval = setInterval(simulateReading, 2000);
      (window as any).__bleSimInterval = simInterval;
      return;
    }

    // ── Web Bluetooth ──
    if (device.nativeDevice) {
      try {
        const btDevice = device.nativeDevice;
        const server = await btDevice.gatt!.connect();
        setConnectedDevice(device);
        setStatus("connected");
        setHasStandardServices(null); // unknown until probed
        webBtCharacteristicsRef.current = [];

        btDevice.addEventListener("gattserverdisconnected", () => {
          setConnectedDevice(null);
          setStatus("idle");
          setHasStandardServices(null);
          setSignals({ heartRate: null, spo2: null, systolicBp: null, diastolicBp: null });
        });

        let foundServices = 0;

        // Heart Rate
        try {
          const hrService = await server.getPrimaryService(HEART_RATE_SERVICE);
          const hrChar = await hrService.getCharacteristic(HEART_RATE_MEASUREMENT);
          hrChar.addEventListener("characteristicvaluechanged", (e: Event) => {
            const value = (e.target as any).value as DataView;
            const flags = value.getUint8(0);
            const hr = flags & 0x01 ? value.getUint16(1, true) : value.getUint8(1);
            setSignals((prev) => ({ ...prev, heartRate: hr }));
          });
          await hrChar.startNotifications();
          webBtCharacteristicsRef.current.push(hrChar);
          foundServices++;
        } catch {}

        // Blood Pressure
        try {
          const bpService = await server.getPrimaryService(BLOOD_PRESSURE_SERVICE);
          const bpChar = await bpService.getCharacteristic(BLOOD_PRESSURE_MEASUREMENT);
          bpChar.addEventListener("characteristicvaluechanged", (e: Event) => {
            const value = (e.target as any).value as DataView;
            const systolic = value.getUint16(1, true);
            const diastolic = value.getUint16(3, true);
            setSignals((prev) => ({ ...prev, systolicBp: systolic, diastolicBp: diastolic }));
          });
          await bpChar.startNotifications();
          webBtCharacteristicsRef.current.push(bpChar);
          foundServices++;
        } catch {}

        // SpO2
        try {
          const spo2Service = await server.getPrimaryService(PULSE_OXIMETER_SERVICE);
          const spo2Char = await spo2Service.getCharacteristic(SPO2_MEASUREMENT);
          spo2Char.addEventListener("characteristicvaluechanged", (e: Event) => {
            const value = (e.target as any).value as DataView;
            const spo2 = value.getUint8(1);
            setSignals((prev) => ({ ...prev, spo2 }));
          });
          await spo2Char.startNotifications();
          webBtCharacteristicsRef.current.push(spo2Char);
          foundServices++;
        } catch {}

        // Mark whether standard GATT services were found
        // (Huawei/Samsung/Xiaomi proprietary watches will have foundServices === 0)
        setHasStandardServices(foundServices > 0);
      } catch (e: any) {
        setError(e.message || "فشل الاتصال بالجهاز");
        setStatus("error");
      }
      return;
    }

    // ── Capacitor Native ──
    const client = await getCapacitorBleClient();
    if (!client) {
      setError("لا يمكن الاتصال بدون Capacitor أو Web Bluetooth");
      setStatus("error");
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

      try {
        await client.startNotifications(device.deviceId, HEART_RATE_SERVICE, HEART_RATE_MEASUREMENT,
          (value: DataView) => {
            const flags = value.getUint8(0);
            const hr = flags & 0x01 ? value.getUint16(1, true) : value.getUint8(1);
            setSignals((prev) => ({ ...prev, heartRate: hr }));
          }
        );
      } catch {}
      try {
        await client.startNotifications(device.deviceId, BLOOD_PRESSURE_SERVICE, BLOOD_PRESSURE_MEASUREMENT,
          (value: DataView) => {
            const systolic = value.getUint16(1, true);
            const diastolic = value.getUint16(3, true);
            setSignals((prev) => ({ ...prev, systolicBp: systolic, diastolicBp: diastolic }));
          }
        );
      } catch {}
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

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    if ((window as any).__bleSimInterval) {
      clearInterval((window as any).__bleSimInterval);
      delete (window as any).__bleSimInterval;
    }

    // Stop Web Bluetooth notifications
    for (const char of webBtCharacteristicsRef.current) {
      try { await char.stopNotifications(); } catch {}
    }
    webBtCharacteristicsRef.current = [];

    if (connectedDevice) {
      // Web Bluetooth disconnect
      if (connectedDevice.nativeDevice?.gatt?.connected) {
        try { connectedDevice.nativeDevice.gatt.disconnect(); } catch {}
      }
      // Capacitor disconnect
      const client = await getCapacitorBleClient();
      if (client && !connectedDevice.deviceId.startsWith("sim-") && !connectedDevice.nativeDevice) {
        try { await client.disconnect(connectedDevice.deviceId); } catch {}
      }
    }

    setConnectedDevice(null);
    setSignals({ heartRate: null, spo2: null, systolicBp: null, diastolicBp: null });
    setHasStandardServices(null);
    setStatus("idle");
  }, [connectedDevice]);

  return {
    status,
    devices,
    connectedDevice,
    signals,
    error,
    hasStandardServices,
    isNativePlatform,
    hasWebBluetooth,
    scan,
    stopScan,
    connectDevice,
    disconnect,
  };
}

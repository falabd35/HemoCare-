import { createContext, useContext, ReactNode } from "react";
import { useBLE, BioSignals, BLEDevice } from "@/hooks/useBLE";

type BLEStatus = "idle" | "scanning" | "connecting" | "connected" | "error";

interface BLEContextValue {
  status: BLEStatus;
  devices: BLEDevice[];
  connectedDevice: BLEDevice | null;
  signals: BioSignals;
  error: string | null;
  hasStandardServices: boolean | null;
  isNativePlatform: () => boolean;
  hasWebBluetooth: () => boolean;
  scan: () => Promise<void>;
  stopScan: () => Promise<void>;
  connectDevice: (device: BLEDevice) => Promise<void>;
  disconnect: () => Promise<void>;
}

const BLEContext = createContext<BLEContextValue | null>(null);

export function BLEProvider({ children }: { children: ReactNode }) {
  const ble = useBLE();
  return <BLEContext.Provider value={ble}>{children}</BLEContext.Provider>;
}

export function useBLEContext(): BLEContextValue {
  const ctx = useContext(BLEContext);
  if (!ctx) throw new Error("useBLEContext must be used inside <BLEProvider>");
  return ctx;
}

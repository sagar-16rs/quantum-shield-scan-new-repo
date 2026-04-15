import { createContext, useContext, type ReactNode } from "react";
import { useScan } from "@/hooks/useScan";

export interface ScanContextValue {
  results: import("@/types/scan").ScanResult[];
  enterpriseScore: number;
  scanId: string | null;
  loading: boolean;
  error: string | null;
  runScan: (targets: string[], options?: { deepScan?: boolean; strictPqc?: boolean }) => Promise<void>;
}

const ScanContext = createContext<ScanContextValue | undefined>(undefined);

export const ScanProvider = ({ children }: { children: ReactNode }) => {
  const scan = useScan();
  return <ScanContext.Provider value={scan}>{children}</ScanContext.Provider>;
};

export const useScanContext = (): ScanContextValue => {
  const context = useContext(ScanContext);
  if (!context) {
    throw new Error("useScanContext must be used within ScanProvider");
  }
  return context;
};

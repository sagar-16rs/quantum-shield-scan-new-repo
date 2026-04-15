import { useCallback, useState } from "react";
import type { ScanResult } from "@/types/scan";

interface UseScanResult {
  results: ScanResult[];
  enterpriseScore: number;
  loading: boolean;
  error: string | null;
  scanId: string | null;
  runScan: (targets: string[], options?: { deepScan?: boolean; strictPqc?: boolean }) => Promise<void>;
}

export function useScan(): UseScanResult {
  const [results, setResults] = useState<ScanResult[]>([]);
  const [enterpriseScore, setEnterpriseScore] = useState(0);
  const [scanId, setScanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runScan = useCallback(async (targets: string[], options?: { deepScan?: boolean; strictPqc?: boolean }) => {
    setLoading(true);
    setError(null);
    setResults([]);
    setEnterpriseScore(0);
    setScanId(null);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targets, deep_scan: options?.deepScan === true, strict_pqc: options?.strictPqc === true }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.error || payload?.message || "Scan failed");
      }

      const payload = await response.json();
      setResults(payload.results || []);
      setEnterpriseScore(payload.enterprise_score || 0);
      setScanId(payload.scan_id || null);
    } catch (err: any) {
      setError(err?.message || "Unable to scan");
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    results,
    enterpriseScore,
    scanId,
    loading,
    error,
    runScan,
  };
}

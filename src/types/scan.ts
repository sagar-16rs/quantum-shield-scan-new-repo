export interface ScanResult {
  endpoint: string;
  status: string;
  protocol: string | null;
  cipher: string | null;
  hsts_enabled: boolean;
  open_ports: number[];
  vpn_detected: boolean;
  is_api: boolean;
  certificate: {
    subject: string;
    issuer: string;
    valid_from: string;
    valid_until: string;
    key_algorithm: string;
    key_size: number;
    san: string[];
  } | null;
  score: number;
  tier: string;
  qvi_score: number;
  grade: string;
  pqc_label: string;
  vulnerabilities: string[];
  recommendations: string[];
  error?: string | null;
}

export interface ScanResponse {
  status: "success" | "error";
  results: ScanResult[];
  enterprise_score: number;
  scan_count: number;
  deep_scan: boolean;
  timestamp: string;
}

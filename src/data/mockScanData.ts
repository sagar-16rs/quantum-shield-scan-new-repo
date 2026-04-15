export type TierLevel = "Elite" | "Strong" | "Standard" | "Critical" | "Legacy";
export type RiskLevel = "Critical" | "High" | "Medium" | "Low";
export type AssetType = "Web App" | "API" | "Server" | "Gateway" | "Load Balancer" | "Other";
export type CertStatus = "Valid" | "Expiring" | "Expired";

export interface ScannedAsset {
  id: string;
  endpoint: string;
  url: string;
  ip: string;
  ipv6: string;
  type: AssetType;
  owner: string;
  risk: RiskLevel;
  tlsVersion: string;
  cipher: string;
  keySize: number;
  keyAlgorithm: string;
  scoreV1: number;
  qviScore: number;
  tier: TierLevel;
  forwardSecrecy: boolean;
  forwardSecrecyGrade: string;
  hsts: boolean;
  vpnDetected: boolean;
  vpnPort: number | null;
  pqcReadiness: "Fully Quantum Safe" | "PQC Ready" | "Not PQC Ready";
  pqcAlgorithms: string[];
  certSubject: string;
  certIssuer: string;
  certExpiry: string;
  certKeySize: number;
  certStatus: CertStatus;
  certSAN: string[];
  alpn: string[];
  apiEndpoints: string[];
  openPorts: number[];
  vulnerabilities: string[];
  recommendation: string;
  lastScanned: string;
  location: string;
}

export const mockAssets: ScannedAsset[] = [
  {
    id: "asset-001", endpoint: "api.quantumbank.com", url: "https://api.quantumbank.com",
    ip: "34.12.11.90", ipv6: "2001:0db8:85a3:8a2e:0450:1111", type: "API", owner: "DevOps",
    risk: "Low", tlsVersion: "TLS 1.3", cipher: "AES-256-GCM", keySize: 256,
    keyAlgorithm: "ML-KEM-768", scoreV1: 98, qviScore: 950, tier: "Elite",
    forwardSecrecy: true, forwardSecrecyGrade: "A", hsts: true,
    vpnDetected: false, vpnPort: null, pqcReadiness: "Fully Quantum Safe",
    pqcAlgorithms: ["ML-KEM-768", "ML-DSA-65", "Kyber-1024"],
    certSubject: "api.quantumbank.com", certIssuer: "DigiCert Global G3",
    certExpiry: "2026-12-15", certKeySize: 4096, certStatus: "Valid",
    certSAN: ["api.quantumbank.com", "*.quantumbank.com"],
    alpn: ["h2", "http/1.1"], apiEndpoints: ["/api/v2/accounts", "/api/v2/transfers"],
    openPorts: [443], vulnerabilities: [],
    recommendation: "Fully quantum-safe. Continue monitoring for algorithm updates.",
    lastScanned: "2026-04-13T08:30:00Z", location: "Mumbai, India",
  },
  {
    id: "asset-002", endpoint: "portal.quantumbank.com", url: "https://portal.quantumbank.com",
    ip: "34.12.11.45", ipv6: "2001:0db8:85a3:8a2e:0370:7334", type: "Web App", owner: "IT",
    risk: "Medium", tlsVersion: "TLS 1.3", cipher: "ChaCha20-Poly1305", keySize: 256,
    keyAlgorithm: "X25519", scoreV1: 88, qviScore: 820, tier: "Strong",
    forwardSecrecy: true, forwardSecrecyGrade: "A", hsts: true,
    vpnDetected: false, vpnPort: null, pqcReadiness: "PQC Ready",
    pqcAlgorithms: ["Kyber-512"],
    certSubject: "portal.quantumbank.com", certIssuer: "Let's Encrypt R3",
    certExpiry: "2026-07-01", certKeySize: 2048, certStatus: "Valid",
    certSAN: ["portal.quantumbank.com"], alpn: ["h2", "http/1.1"],
    apiEndpoints: ["/api/v1/auth", "/graphql"], openPorts: [443, 8443],
    vulnerabilities: [],
    recommendation: "Upgrade key exchange to ML-KEM-768 for full quantum safety.",
    lastScanned: "2026-04-13T08:31:00Z", location: "Delhi, India",
  },
  {
    id: "asset-003", endpoint: "mail.quantumbank.com", url: "https://mail.quantumbank.com",
    ip: "35.11.44.10", ipv6: "2001:0db8:85a3:8a2e:0a10:ff21", type: "Server", owner: "IT",
    risk: "Medium", tlsVersion: "TLS 1.2", cipher: "AES-128-CBC", keySize: 128,
    keyAlgorithm: "RSA-2048", scoreV1: 65, qviScore: 580, tier: "Standard",
    forwardSecrecy: true, forwardSecrecyGrade: "C", hsts: false,
    vpnDetected: true, vpnPort: 1194, pqcReadiness: "Not PQC Ready",
    pqcAlgorithms: [],
    certSubject: "mail.quantumbank.com", certIssuer: "GeoTrust RSA CA",
    certExpiry: "2026-05-20", certKeySize: 2048, certStatus: "Expiring",
    certSAN: ["mail.quantumbank.com"], alpn: ["http/1.1"],
    apiEndpoints: [], openPorts: [443, 993, 1194],
    vulnerabilities: ["CBC mode susceptible to padding oracle attacks"],
    recommendation: "Upgrade to TLS 1.3, switch cipher to AES-256-GCM, enable HSTS.",
    lastScanned: "2026-04-13T08:32:00Z", location: "Singapore",
  },
  {
    id: "asset-004", endpoint: "legacy-admin.quantumbank.com", url: "https://legacy-admin.quantumbank.com",
    ip: "34.55.90.21", ipv6: "2001:0db8:85a3:8a2e:0990:abcd", type: "Gateway", owner: "Infra",
    risk: "Critical", tlsVersion: "TLS 1.1", cipher: "RC4-SHA", keySize: 128,
    keyAlgorithm: "RSA-1024", scoreV1: 28, qviScore: 400, tier: "Critical",
    forwardSecrecy: false, forwardSecrecyGrade: "F", hsts: false,
    vpnDetected: false, vpnPort: null, pqcReadiness: "Not PQC Ready",
    pqcAlgorithms: [],
    certSubject: "legacy-admin.quantumbank.com", certIssuer: "Self-Signed",
    certExpiry: "2025-01-15", certKeySize: 1024, certStatus: "Expired",
    certSAN: [], alpn: [],
    apiEndpoints: ["/api/admin"], openPorts: [443, 8443, 9443],
    vulnerabilities: [
      "RC4 cipher is broken (CVE-2015-2808)",
      "TLS 1.1 deprecated (RFC 8996)",
      "RSA-1024 key is factorable",
      "Certificate expired",
      "POODLE vulnerability (SSLv3 fallback)",
    ],
    recommendation: "URGENT: Decommission or fully rebuild with TLS 1.3 + ML-KEM.",
    lastScanned: "2026-04-13T08:33:00Z", location: "USA",
  },
  {
    id: "asset-005", endpoint: "dev.quantumbank.com", url: "https://dev.quantumbank.com",
    ip: "34.77.21.12", ipv6: "2001:0db8:85a3:8a2e:0b30:3344", type: "Web App", owner: "IT",
    risk: "High", tlsVersion: "TLS 1.2", cipher: "DES-CBC3-SHA", keySize: 112,
    keyAlgorithm: "RSA-2048", scoreV1: 42, qviScore: 450, tier: "Legacy",
    forwardSecrecy: false, forwardSecrecyGrade: "F", hsts: false,
    vpnDetected: false, vpnPort: null, pqcReadiness: "Not PQC Ready",
    pqcAlgorithms: [],
    certSubject: "dev.quantumbank.com", certIssuer: "Let's Encrypt R3",
    certExpiry: "2026-06-01", certKeySize: 2048, certStatus: "Valid",
    certSAN: ["dev.quantumbank.com", "staging.quantumbank.com"],
    alpn: ["http/1.1"],
    apiEndpoints: ["/api/v1/test", "/api/debug"], openPorts: [443, 8080, 9443],
    vulnerabilities: [
      "3DES cipher is weak (SWEET32 attack)",
      "No forward secrecy configured",
      "BEAST vulnerability (TLS 1.0 fallback enabled)",
    ],
    recommendation: "Upgrade cipher suite to AES-256-GCM, enable ECDHE for forward secrecy.",
    lastScanned: "2026-04-13T08:34:00Z", location: "Germany",
  },
  {
    id: "asset-006", endpoint: "payments.quantumbank.com", url: "https://payments.quantumbank.com",
    ip: "10.0.5.100", ipv6: "2001:0db8:85a3:8a2e:0c40:5566", type: "API", owner: "DevOps",
    risk: "Low", tlsVersion: "TLS 1.3", cipher: "AES-256-GCM", keySize: 256,
    keyAlgorithm: "ML-KEM-1024", scoreV1: 96, qviScore: 940, tier: "Elite",
    forwardSecrecy: true, forwardSecrecyGrade: "A+", hsts: true,
    vpnDetected: false, vpnPort: null, pqcReadiness: "Fully Quantum Safe",
    pqcAlgorithms: ["ML-KEM-1024", "ML-DSA-87"],
    certSubject: "payments.quantumbank.com", certIssuer: "DigiCert Global G3",
    certExpiry: "2027-03-01", certKeySize: 4096, certStatus: "Valid",
    certSAN: ["payments.quantumbank.com"], alpn: ["h2", "h3"],
    apiEndpoints: ["/api/v3/pay", "/api/v3/settle"], openPorts: [443],
    vulnerabilities: [],
    recommendation: "Exemplary configuration. Use as template for other services.",
    lastScanned: "2026-04-13T08:35:00Z", location: "Mumbai, India",
  },
  {
    id: "asset-007", endpoint: "cdn.quantumbank.com", url: "https://cdn.quantumbank.com",
    ip: "10.0.6.50", ipv6: "2001:0db8:85a3:8a2e:0d50:7788", type: "Load Balancer", owner: "Infra",
    risk: "Low", tlsVersion: "TLS 1.3", cipher: "AES-256-GCM", keySize: 256,
    keyAlgorithm: "X25519", scoreV1: 85, qviScore: 780, tier: "Strong",
    forwardSecrecy: true, forwardSecrecyGrade: "A", hsts: true,
    vpnDetected: false, vpnPort: null, pqcReadiness: "PQC Ready",
    pqcAlgorithms: ["Kyber-768"],
    certSubject: "cdn.quantumbank.com", certIssuer: "Cloudflare Inc",
    certExpiry: "2026-09-15", certKeySize: 2048, certStatus: "Valid",
    certSAN: ["cdn.quantumbank.com", "static.quantumbank.com"], alpn: ["h2", "h3"],
    apiEndpoints: [], openPorts: [443, 80],
    vulnerabilities: [],
    recommendation: "Consider upgrading to ML-KEM key exchange.",
    lastScanned: "2026-04-13T08:36:00Z", location: "Singapore",
  },
  {
    id: "asset-008", endpoint: "vpn.quantumbank.com", url: "https://vpn.quantumbank.com",
    ip: "10.0.7.10", ipv6: "2001:0db8:85a3:8a2e:0e60:9900", type: "Gateway", owner: "Infra",
    risk: "High", tlsVersion: "TLS 1.2", cipher: "AES-128-GCM", keySize: 128,
    keyAlgorithm: "RSA-2048", scoreV1: 58, qviScore: 520, tier: "Standard",
    forwardSecrecy: true, forwardSecrecyGrade: "B", hsts: false,
    vpnDetected: true, vpnPort: 443, pqcReadiness: "Not PQC Ready",
    pqcAlgorithms: [],
    certSubject: "vpn.quantumbank.com", certIssuer: "COMODO RSA",
    certExpiry: "2026-04-30", certKeySize: 2048, certStatus: "Expiring",
    certSAN: ["vpn.quantumbank.com"], alpn: ["http/1.1"],
    apiEndpoints: [], openPorts: [443, 1194, 500],
    vulnerabilities: ["AES-128 key size below recommended 256-bit"],
    recommendation: "Upgrade to AES-256 and implement PQC key exchange.",
    lastScanned: "2026-04-13T08:37:00Z", location: "Delhi, India",
  },
];

// Discovery mock data
export interface DiscoveryDomain {
  detectionDate: string;
  domainName: string;
  registrationDate: string;
  registrar: string;
  companyName: string;
  status: "New" | "False Positive" | "Confirmed";
}

export const mockDomains: DiscoveryDomain[] = [
  { detectionDate: "03 Mar 2026", domainName: "www.cos.pnb.bank.in", registrationDate: "17 Feb 2005", registrar: "National Internet Exchange of India", companyName: "PNB", status: "New" },
  { detectionDate: "17 Oct 2024", domainName: "www2.pnbrrbkiosk.in", registrationDate: "22 Mar 2021", registrar: "National Internet Exchange of India", companyName: "PNB", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", domainName: "upload.pnbuniv.net.in", registrationDate: "22 Mar 2021", registrar: "National Internet Exchange of India", companyName: "PNB", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", domainName: "postman.pnb.bank.in", registrationDate: "22 Mar 2021", registrar: "National Internet Exchange of India", companyName: "PNB", status: "False Positive" },
  { detectionDate: "17 Nov 2024", domainName: "proxy.pnb.bank.in", registrationDate: "22 Mar 2021", registrar: "National Internet Exchange of India", companyName: "PNB", status: "New" },
];

export interface DiscoverySSL {
  detectionDate: string;
  fingerprint: string;
  validFrom: string;
  commonName: string;
  companyName: string;
  ca: string;
  status: "New" | "False Positive" | "Confirmed";
}

export const mockSSLCerts: DiscoverySSL[] = [
  { detectionDate: "10 Mar 2026", fingerprint: "b7563b983bfd217d471f607c9bbc509034a6", validFrom: "08 Feb 2026", commonName: "Generic Cert for WF Ovrd", companyName: "PNB", ca: "Symantec", status: "New" },
  { detectionDate: "10 Mar 2026", fingerprint: "d8527f5c3e99b37164a8f3274a914506c94", validFrom: "07 Feb 2026", commonName: "Generic Cert for WF Ovrd", companyName: "PNB", ca: "DigiCert", status: "New" },
  { detectionDate: "10 Mar 2026", fingerprint: "abe3195b86704f88cb75c7bcd11c69b9e493", validFrom: "06 Feb 2026", commonName: "Generic Cert for WF Ovrd", companyName: "PNB", ca: "Entrust", status: "Confirmed" },
];

export interface DiscoveryIP {
  detectionDate: string;
  ipAddress: string;
  ports: string;
  subnet: string;
  asn: string;
  netname: string;
  location: string;
  company: string;
  status: "New" | "False Positive" | "Confirmed";
}

export const mockIPs: DiscoveryIP[] = [
  { detectionDate: "05 Mar 2026", ipAddress: "40.104.62.216", ports: "80", subnet: "103.107.224.0/22", asn: "AS9583", netname: "MSFT", location: "Mumbai", company: "Punjab National Bank", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", ipAddress: "40.101.72.212", ports: "80", subnet: "103.107.224.0/22", asn: "AS9583", netname: "-", location: "India", company: "Punjab National Bank", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", ipAddress: "103.25.151.22", ports: "53,80", subnet: "103.107.224.0/22", asn: "AS9583", netname: "Quantum-Link-Co", location: "Nashik, India", company: "Punjab National Bank", status: "New" },
  { detectionDate: "17 Nov 2024", ipAddress: "181.65.122.92", ports: "80,443", subnet: "103.107.224.0/22", asn: "AS9583", netname: "E2E-Networks-IN", location: "Chennai, India", company: "Punjab National Bank", status: "Confirmed" },
  { detectionDate: "17 Nov 2024", ipAddress: "20.153.63.72", ports: "443", subnet: "103.107.224.0/22", asn: "AS9583", netname: "-", location: "Leh, India", company: "Punjab National Bank", status: "New" },
];

export interface DiscoverySoftware {
  detectionDate: string;
  product: string;
  version: string;
  type: string;
  port: string;
  host: string;
  company: string;
  status: "New" | "False Positive" | "Confirmed";
}

export const mockSoftware: DiscoverySoftware[] = [
  { detectionDate: "05 Mar 2026", product: "http_server", version: "-", type: "WebServer", port: "443", host: "49.51.98.173", company: "PNB", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", product: "http_server", version: "-", type: "WebServer", port: "587", host: "49.52.123.215", company: "PNB", status: "Confirmed" },
  { detectionDate: "17 Oct 2024", product: "Apache", version: "-", type: "WebServer", port: "443", host: "40.59.99.173", company: "PNB", status: "New" },
  { detectionDate: "17 Oct 2024", product: "IIS", version: "10.0", type: "WebServer", port: "80", host: "40.101.27.212", company: "PNB", status: "Confirmed" },
  { detectionDate: "17 Nov 2024", product: "Microsoft – IIS", version: "10.0", type: "WebServer", port: "80", host: "401.10.274.14", company: "PNB", status: "False Positive" },
  { detectionDate: "06 Mar 2026", product: "OpenResty", version: "1.27.1.1", type: "Web Server", port: "2087", host: "66.68.262.93", company: "PNB", status: "New" },
];

// Nameserver records
export interface NameserverRecord {
  hostname: string;
  type: string;
  ip: string;
  ipv6: string;
  ttl: number;
}

export const mockNameservers: NameserverRecord[] = [
  { hostname: "ns1.company.com", type: "NS", ip: "192.0.2.10", ipv6: "2001:0db8::10", ttl: 3600 },
  { hostname: "ns2.company.com", type: "NS", ip: "192.0.2.11", ipv6: "2001:0db6::11", ttl: 3600 },
  { hostname: "ns3.company.com", type: "NS", ip: "192.0.2.12", ipv6: "2001:0db8::12", ttl: 3600 },
  { hostname: "www.company.com", type: "A", ip: "34.12.11.45", ipv6: "2001:0db8:85a3:8a2a:0579", ttl: 300 },
  { hostname: "mail.company.com", type: "MX", ip: "35.11.44.10", ipv6: "2001:0db8:85a3:8a2a:0a10", ttl: 300 },
];

// CBOM dashboard data
export const cbomStats = {
  totalApplications: 17,
  sitesSurveyed: 56,
  activeCertificates: 93,
  weakCryptography: 22,
  certificateIssues: 7,
};

export const keyLengthDistribution = [
  { name: "4096-bit", value: 4 },
  { name: "3072-bit", value: 8 },
  { name: "2048-bit", value: 44 },
  { name: "1024-bit", value: 2 },
  { name: "< 1024-bit", value: 1 },
];

export const cipherUsageData = [
  { name: "ECDHE-RSA-AES256-GCM-SHA384", value: 29 },
  { name: "ECDHE-ECDSA-AES256-GCM-SHA384", value: 23 },
  { name: "AES256-GCM-SHA384", value: 19 },
  { name: "AES128-GCM-SHA256", value: 15 },
  { name: "TLS_RSA_WITH_DES_CBC_SHA", value: 9 },
];

export const topCAData = [
  { name: "DigiCert", value: 39 },
  { name: "Let's Encrypt", value: 24 },
  { name: "COMODO", value: 16 },
  { name: "GlobalSign", value: 12 },
  { name: "Other", value: 9 },
];

// Helper functions
export const getEnterpriseScore = (): number => {
  const avg = mockAssets.reduce((sum, a) => sum + a.qviScore, 0) / mockAssets.length;
  return Math.round(avg);
};

export const getCriticalCount = (): number =>
  mockAssets.filter(a => a.tier === "Critical" || a.tier === "Legacy").length;

export const getTierColor = (tier: TierLevel): string => {
  switch (tier) {
    case "Elite": return "tier-elite";
    case "Strong": return "tier-strong";
    case "Standard": return "tier-standard";
    case "Critical": return "tier-critical";
    case "Legacy": return "tier-critical";
  }
};

export const getRiskColor = (risk: RiskLevel): string => {
  switch (risk) {
    case "Critical": return "text-destructive";
    case "High": return "text-destructive";
    case "Medium": return "text-accent";
    case "Low": return "text-primary";
  }
};

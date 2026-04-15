import type { ScanResult } from "@/types/scan";

export type AssetType = "Web App" | "API" | "Server" | "Gateway" | "Load Balancer" | "Other";
export type RiskLevel = "Critical" | "High" | "Medium" | "Low";
export type CertStatus = "Valid" | "Expiring" | "Expired";

export const getHostname = (endpoint: string) => endpoint.split(":")[0];

export const getAssetType = (result: ScanResult): AssetType => {
  const endpoint = result.endpoint.toLowerCase();
  if (result.is_api || endpoint.includes("/api") || endpoint.includes("/graphql")) {
    return "API";
  }
  if (endpoint.includes("gateway") || endpoint.includes("admin") || endpoint.includes("vpn")) {
    return "Gateway";
  }
  if (result.vpn_detected || endpoint.includes("vpn")) {
    return "Server";
  }
  if (endpoint.includes("dev") || endpoint.includes("portal") || endpoint.includes("app")) {
    return "Web App";
  }
  return "Other";
};

export const getRiskLevel = (score: number): RiskLevel => {
  if (score <= 30) return "Critical";
  if (score <= 60) return "High";
  if (score <= 80) return "Medium";
  return "Low";
};

export const getCertStatus = (validUntil: string | null): CertStatus => {
  if (!validUntil) return "Expired";
  const date = new Date(validUntil);
  const now = new Date();
  if (Number.isNaN(date.getTime())) return "Expired";
  if (date < now) return "Expired";
  if (date.getTime() - now.getTime() < 1000 * 60 * 60 * 24 * 30) return "Expiring";
  return "Valid";
};

export const getTierColor = (tier: string) => {
  const normalized = tier.toLowerCase();
  if (normalized.includes("elite")) return "text-primary";
  if (normalized.includes("strong")) return "text-cyber-strong";
  if (normalized.includes("standard")) return "text-accent";
  if (normalized.includes("legacy")) return "text-destructive";
  if (normalized.includes("critical")) return "text-destructive";
  return "text-muted-foreground";
};

export const getRiskColor = (risk: RiskLevel) => {
  if (risk === "Critical") return "text-destructive";
  if (risk === "High") return "text-accent";
  if (risk === "Medium") return "text-cyber-strong";
  return "text-primary";
};

export const getForwardSecrecyGrade = (cipher: string | null) => {
  if (!cipher) return "F";
  const value = cipher.toUpperCase();
  if (value.includes("ECDHE") || value.includes("DHE")) return "A";
  if (value.includes("CHACHA20") || value.includes("GCM")) return "B";
  return "F";
};

export const formatPqcReadiness = (label: string) => {
  if (label.includes("Fully Quantum Safe")) return "Fully Quantum Safe";
  if (label.includes("PQC Ready")) return "PQC Ready";
  return "Not PQC Ready";
};

export const getIssuerName = (issuer: string | undefined) => {
  return issuer ? issuer.split(" ").slice(0, 3).join(" ") : "Unknown";
};

export const deriveAssetIdentifier = (result: ScanResult) => ({
  id: `${getHostname(result.endpoint)}-${result.protocol}-${result.score}-${result.qvi_score}`,
  endpoint: result.endpoint,
  url: `https://${getHostname(result.endpoint)}`,
  ip: result.ip || "Unknown",
  ipv6: "Unknown",
  type: getAssetType(result),
  owner: "Security Ops",
  risk: getRiskLevel(result.score),
  tlsVersion: result.protocol || "Unknown",
  cipher: result.cipher || "Unknown",
  keySize: result.certificate?.key_size || 0,
  keyAlgorithm: result.certificate?.key_algorithm || "Unknown",
  scoreV1: result.score,
  qviScore: result.qvi_score,
  tier: result.tier as any,
  forwardSecrecy: result.cipher ? /ECDHE|DHE/i.test(result.cipher) : false,
  forwardSecrecyGrade: getForwardSecrecyGrade(result.cipher),
  hsts: result.hsts_enabled,
  vpnDetected: result.vpn_detected,
  vpnPort: result.open_ports.find((port) => [1194, 443].includes(port)) ?? null,
  pqcReadiness: formatPqcReadiness(result.pqc_label) as any,
  pqcAlgorithms: result.pqc_label.includes("PQC") ? ["Kyber-512"] : [],
  certSubject: result.certificate?.subject || getHostname(result.endpoint),
  certIssuer: result.certificate?.issuer || "Unknown",
  certExpiry: result.certificate?.valid_until || "Unknown",
  certKeySize: result.certificate?.key_size || 0,
  certStatus: getCertStatus(result.certificate?.valid_until || null),
  certSAN: result.certificate?.san || [],
  alpn: result.alpn || [],
  apiEndpoints: result.is_api ? ["/api", "/graphql"] : [],
  openPorts: result.open_ports,
  vulnerabilities: result.vulnerabilities,
  recommendation: result.recommendations.join("; ") || "Review configuration and scan findings.",
  lastScanned: result.last_scanned || new Date().toISOString(),
  location: "Unknown",
});

export const getScanAssets = (results: ScanResult[]) => results.map(deriveAssetIdentifier);

export const getUniqueDomains = (results: ScanResult[]) => {
  const hostnames = results.map((result) => getHostname(result.endpoint));
  return Array.from(new Set(hostnames)).map((hostname) => ({ hostname, status: results.some((r) => r.status !== "Success") ? "Needs Review" : "Confirmed", discoveredAt: new Date().toISOString(), source: "Scan" }));
};

export const getSslSummary = (results: ScanResult[]) => results.map((result) => ({
  endpoint: result.endpoint,
  issuer: result.certificate?.issuer || "Unknown",
  validFrom: result.certificate?.valid_from || "Unknown",
  validTo: result.certificate?.valid_until || "Unknown",
  fingerprint: result.certificate?.subject || "Unknown",
  status: result.status === "Success" ? "Confirmed" : "Needs Review",
}));

export const getIpRecords = (results: ScanResult[]) => results.map((result) => ({
  endpoint: result.endpoint,
  ip: result.ip || "Unknown",
  ports: result.open_ports.join(", ") || "443",
  subnet: "Unknown",
  asn: "N/A",
  netname: "N/A",
  location: result.ip ? "Unknown" : "Unknown",
  company: "Unknown",
  status: result.status === "Success" ? "Confirmed" : "Needs Review",
}));

export const getSoftwareInventory = (results: ScanResult[]) => results.map((result) => ({
  endpoint: result.endpoint,
  product: result.cipher || "Unknown",
  version: result.protocol || "Unknown",
  type: result.is_api ? "API" : "TLS Service",
  port: result.open_ports[0] || 443,
  host: getHostname(result.endpoint),
  company: "Security Team",
  status: result.status === "Success" ? "Confirmed" : "New",
}));

export const getCBOMStats = (results: ScanResult[]) => {
  const totalApplications = results.length;
  const activeCertificates = results.filter((r) => r.status === "Success").length;
  const weakCryptography = results.filter((r) => r.score < 60).length;
  const certificateIssues = results.filter((r) => r.status !== "Success" || r.score < 50).length;

  const keyLengths = results.reduce<Record<string, number>>((acc, r) => {
    const keyLen = `${r.certificate?.key_size || 0}-bit`;
    acc[keyLen] = (acc[keyLen] || 0) + 1;
    return acc;
  }, {});

  const cipherUsage = results.reduce<Record<string, number>>((acc, r) => {
    const cipher = r.cipher || "Unknown";
    acc[cipher] = (acc[cipher] || 0) + 1;
    return acc;
  }, {});

  const topCAs = results.reduce<Record<string, number>>((acc, r) => {
    const issuer = getIssuerName(r.certificate?.issuer || "Unknown");
    acc[issuer] = (acc[issuer] || 0) + 1;
    return acc;
  }, {});

  return {
    totalApplications,
    sitesSurveyed: results.length,
    activeCertificates,
    weakCryptography,
    certificateIssues,
    keyLengthDistribution: Object.entries(keyLengths).map(([name, value]) => ({ name, value })),
    cipherUsageData: Object.entries(cipherUsage).map(([name, value]) => ({ name, value })),
    topCAData: Object.entries(topCAs).map(([name, value]) => ({ name, value })),
  };
};

export const getPQCPosture = (results: ScanResult[]) => {
  const tiers = results.reduce(
    (acc, result) => {
      const tier = result.tier || "Legacy";
      acc[tier as keyof typeof acc] += 1;
      return acc;
    },
    { Elite: 0, Strong: 0, Standard: 0, Legacy: 0, Critical: 0 }
  );

  const total = results.length || 1;
  return {
    ...tiers,
    total,
    elitePercent: Math.round((tiers.Elite / total) * 100),
    readyPercent: Math.round(((tiers.Elite + tiers.Strong) / total) * 100),
    standardPercent: Math.round((tiers.Standard / total) * 100),
    criticalCount: tiers.Critical + tiers.Legacy,
  };
};

export const getRatingTier = (score: number) => {
  if (score >= 700) return "Elite-PQC";
  if (score >= 400) return "Standard";
  return "Legacy";
};

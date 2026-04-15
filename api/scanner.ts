import tls from "tls";
import net from "net";
import dns from "dns";
import https from "https";
import { URL } from "url";

const COMMON_TLS_PORTS = [443, 8443, 9443];
const VPN_PORTS = [1194, 443];
const COMMON_SUBDOMAINS = ["api", "dev", "test", "portal", "login", "gateway"];
const API_PATTERNS = ["/api", "/v1", "/v2", "/graphql"];
const PQC_MARKERS = ["KYBER", "ML-KEM", "DILITHIUM"];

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

function normalizeTarget(target: string) {
  let url = target;
  if (!url.includes("://")) {
    url = `https://${url}`;
  }

  try {
    const parsed = new URL(url);
    return {
      hostname: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 443,
    };
  } catch (error) {
    return {
      hostname: target,
      port: 443,
    };
  }
}

function detectCipherStrength(cipher: string): string {
  const value = cipher.toUpperCase();
  if (value.includes("CHACHA20") || value.includes("GCM")) {
    return "strong";
  }
  if (value.includes("CBC")) {
    return "medium";
  }
  if (["RC4", "DES", "3DES"].some((token) => value.includes(token))) {
    return "weak";
  }
  return "unknown";
}

function detectForwardSecrecy(cipher: string): boolean {
  return ["ECDHE", "DHE"].some((token) => cipher.toUpperCase().includes(token));
}

function detectApi(endpoint: string): boolean {
  return API_PATTERNS.some((pattern) => endpoint.toLowerCase().includes(pattern));
}

function detectVulnerabilities(protocol: string, cipher: string): string[] {
  const vulns: string[] = [];
  const p = protocol.toUpperCase();
  const c = cipher.toUpperCase();
  if (p === "SSLV3") {
    vulns.push("POODLE");
  }
  if (p === "TLSV1") {
    vulns.push("BEAST");
  }
  if (c.includes("RC4")) {
    vulns.push("RC4 bias");
  }
  return vulns;
}

async function scanPort(hostname: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect(port, hostname, () => {
      socket.destroy();
      resolve(true);
    });

    socket.setTimeout(2000, () => {
      socket.destroy();
      resolve(false);
    });

    socket.on("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function checkHsts(hostname: string): Promise<boolean> {
  return new Promise((resolve) => {
    const request = https.request(
      {
        hostname,
        method: "HEAD",
        path: "/",
        timeout: 3000,
        rejectUnauthorized: false,
      },
      (res) => {
        resolve(res.headers["strict-transport-security"] !== undefined);
      }
    );

    request.on("error", () => resolve(false));
    request.on("timeout", () => {
      request.destroy();
      resolve(false);
    });
    request.end();
  });
}

async function discoverSubdomains(domain: string): Promise<string[]> {
  const found: string[] = [];
  const promises = COMMON_SUBDOMAINS.map(async (sub) => {
    const candidate = `${sub}.${domain}`;
    try {
      await dns.promises.lookup(candidate);
      found.push(candidate);
    } catch {
      // ignore
    }
  });
  await Promise.all(promises);
  return found;
}

async function scanSingleTarget(target: string, portOverride?: number, strictPqc = false): Promise<ScanResult> {
  const { hostname, port: normalizedPort } = normalizeTarget(target);
  const port = portOverride ?? normalizedPort;
  let status = "Failed";
  let protocol: string | null = null;
  let cipher: string | null = null;
  let certificate: ScanResult["certificate"] = null;
  let hsts_enabled = false;
  let open_ports: number[] = [];
  let vpn_detected = false;
  let vulnerabilities: string[] = [];
  let recommendations: string[] = [];
  let score = 50;
  let tier = "Legacy";
  let qvi_score = 0;
  let grade = "F";
  let pqc_label = "Not PQC Ready";

  try {
    open_ports = [];
    const portResults = await Promise.all(COMMON_TLS_PORTS.concat(VPN_PORTS).map((p) => scanPort(hostname, p)));
    COMMON_TLS_PORTS.concat(VPN_PORTS).forEach((portNum, index) => {
      if (portResults[index]) {
        open_ports.push(portNum);
      }
    });
    vpn_detected = open_ports.some((p) => VPN_PORTS.includes(p));

    const socket = tls.connect(
      {
        host: hostname,
        port,
        servername: hostname,
        rejectUnauthorized: false,
        ALPNProtocols: ["h2", "http/1.1"],
        timeout: 6000,
      },
      () => {
        // no-op
      }
    );

    await new Promise<void>((resolve, reject) => {
      socket.once("secureConnect", () => resolve());
      socket.once("error", (err) => reject(err));
      socket.once("timeout", () => reject(new Error("TLS handshake timeout")));
    });

    const cipherInfo = socket.getCipher();
    if (cipherInfo) {
      cipher = cipherInfo.name;
      protocol = socket.getProtocol();
    }

    const cert = socket.getPeerCertificate();
    if (cert && Object.keys(cert).length) {
      certificate = {
        subject: cert.subject?.CN || hostname,
        issuer: cert.issuer?.CN || "Unknown",
        valid_from: cert.valid_from || "",
        valid_until: cert.valid_to || "",
        key_algorithm: typeof (cert as any).subjectKeyIdentifier !== "undefined" ? "Unknown" : "Unknown",
        key_size: typeof cert.pubkey === "string" ? guessKeySize(cert.pubkey) : 2048,
        san: typeof cert.subjectaltname === "string" ? cert.subjectaltname.split(", ").map((v) => v.replace(/DNS:/gi, "")) : [],
      };
    }

    socket.end();

    hsts_enabled = await checkHsts(hostname);

    status = "Success";
  } catch (error: any) {
    return {
      endpoint: target,
      status: "Failed",
      protocol: null,
      cipher: null,
      hsts_enabled: false,
      open_ports,
      vpn_detected,
      is_api: detectApi(target),
      certificate: null,
      score: 0,
      tier: "Critical",
      qvi_score: 0,
      grade: "F",
      pqc_label: "Not PQC Ready",
      vulnerabilities: [],
      recommendations: [],
      error: error?.message || "Scan failed",
    };
  }

  if (certificate) {
    const keyAlgo = certificate.key_algorithm;
    const keySize = certificate.key_size;
    const isPqcReady = PQC_MARKERS.some((marker) => (cipher || "").toUpperCase().includes(marker));

    vulnerabilities = detectVulnerabilities(protocol || "", cipher || "");

    if (protocol === "TLSv1.3") {
      score += 15;
    } else if (protocol === "TLSv1.2") {
      score += 8;
    } else {
      score -= 20;
      recommendations.push("Upgrade TLS version");
    }

    const strength = detectCipherStrength(cipher || "");
    if (strength === "strong") {
      score += 15;
    } else if (strength === "medium") {
      score += 5;
    } else {
      score -= 20;
      recommendations.push("Weak cipher");
    }

    if (detectForwardSecrecy(cipher || "")) {
      score += 10;
    } else {
      score -= 10;
      recommendations.push("Enable forward secrecy");
    }

    if (keyAlgo === "ECC") {
      score += 10;
    } else if (keyAlgo === "RSA") {
      if (keySize >= 4096) {
        score += 8;
      } else if (keySize >= 3072) {
        score += 6;
      } else if (keySize >= 2048) {
        score += 3;
      } else {
        score -= 15;
        recommendations.push("Weak RSA key");
      }
    }

    if (!hsts_enabled) {
      score -= 10;
      recommendations.push("Enable HSTS");
    }

    if (isPqcReady) {
      score += 10;
    }

    if (strictPqc && !isPqcReady) {
      score -= 15;
      recommendations.push("Implement NIST PQC algorithms");
    }

    score = Math.max(0, Math.min(100, score));
    tier = score >= 85 ? "Elite" : score >= 65 ? "Standard" : score >= 40 ? "Legacy" : "Critical";
    qvi_score = Math.max(0, Math.min(1000, score * 10 + (isPqcReady ? 50 : 0)));
    grade = qvi_score >= 900 ? "A" : qvi_score >= 750 ? "B" : qvi_score >= 500 ? "C" : "F";
    pqc_label = isPqcReady ? "PQC Ready" : strictPqc ? "Requires PQC Upgrade" : "Not PQC Ready";
    if (isPqcReady && protocol === "TLSv1.3") {
      pqc_label = "Fully Quantum Safe";
    }
  }

  return {
    endpoint: port === 443 ? hostname : `${hostname}:${port}`,
    status,
    protocol,
    cipher,
    hsts_enabled,
    open_ports,
    vpn_detected,
    is_api: detectApi(target),
    certificate,
    score,
    tier,
    qvi_score,
    grade,
    pqc_label,
    vulnerabilities,
    recommendations,
  };
}

function guessKeySize(pubkey: string): number {
  if (pubkey.includes("RSA")) {
    return 2048;
  }
  return 256;
}

function expandCidr(target: string): string[] {
  const cidr = target.trim();
  const match = cidr.match(/^([0-9]{1,3}(?:\.[0-9]{1,3}){3})\/(\d{1,2})$/);
  if (!match) {
    return [target];
  }

  const ip = match[1].split(".").map((part) => parseInt(part, 10));
  const bits = parseInt(match[2], 10);
  if (bits < 0 || bits > 32 || ip.some((n) => n < 0 || n > 255)) {
    return [target];
  }

  if (bits > 24) {
    return [target];
  }

  const base = (ip[0] << 24) | (ip[1] << 16) | (ip[2] << 8) | ip[3];
  const hosts: string[] = [];
  const size = 1 << (32 - bits);
  const start = (base & (~(size - 1))) + 1;
  const end = (base | (size - 1)) - 1;

  for (let addr = start; addr <= Math.min(end, start + 255); addr++) {
    hosts.push(`${(addr >>> 24) & 0xff}.${(addr >>> 16) & 0xff}.${(addr >>> 8) & 0xff}.${addr & 0xff}`);
  }

  return hosts.length ? hosts : [target];
}

export async function bulkScan(targets: string[], deepScan = false, strictPqc = false): Promise<ScanResult[]> {
  const expanded = new Set<string>();

  for (const target of targets) {
    expandCidr(target).forEach((t) => expanded.add(t));

    if (deepScan) {
      const domain = target.replace(/https?:\/\//, "").replace(/\/.*/, "");
      const subs = await discoverSubdomains(domain);
      subs.forEach((sub) => expanded.add(sub));
    }
  }

  const ports = deepScan ? COMMON_TLS_PORTS.concat(VPN_PORTS) : [443];
  const tasks: Array<{ target: string; port: number }> = [];

  for (const target of expanded) {
    for (const port of ports) {
      tasks.push({ target, port });
    }
  }

  const results = await Promise.all(
    tasks.map(async (task) => {
      return await scanSingleTarget(task.target, task.port, strictPqc);
    })
  );

  return results;
}

export function enterpriseScore(results: ScanResult[]): number {
  const qviArray = results.filter((result) => result.qvi_score).map((result) => result.qvi_score);
  if (!qviArray.length) return 0;
  return Math.round(qviArray.reduce((sum, value) => sum + value, 0) / qviArray.length);
}

import { Shield, Search, FileCode, ShieldCheck, Star, Server, TrendingUp, Lock, Globe, AlertTriangle } from "lucide-react";
import { useScanContext } from "@/context/scanContext";
import type { PageId } from "@/components/ScanSidebar";

const HomePage = ({ onNavigate }: { onNavigate: (page: PageId) => void }) => {
  const { results: scanResults, enterpriseScore, loading: isScanning, error: scanError } = useScanContext();
  const total = scanResults.length;
  const score = total > 0 ? enterpriseScore : 0;
  const pqcReady = scanResults.filter((result) => result.pqc_label !== "Not PQC Ready").length;
  const pqcPercent = total > 0 ? Math.round((pqcReady / total) * 100) : 0;
  const criticals = scanResults.filter((result) => result.score < 50).length;
  const totalVulns = scanResults.reduce((sum, result) => sum + result.vulnerabilities.length, 0);

  const summaryCards = [
    {
      title: "Assets Discovery",
      value: `${total}`,
      subtitle: "scan targets + discovered endpoints",
      extra: `${total} assets discovered`,
      icon: <Search className="w-6 h-6" />,
      color: "text-primary",
      bg: "bg-primary/10",
      page: "discovery" as PageId,
    },
    {
      title: "Posture of PQC",
      value: `${pqcPercent}%`,
      subtitle: "PQC adoption progress",
      extra: `${pqcReady} of ${total} assets ready`,
      icon: <ShieldCheck className="w-6 h-6" />,
      color: "text-cyber-strong",
      bg: "bg-cyber-strong/10",
      page: "posture" as PageId,
    },
    {
      title: "CBOM",
      value: `${totalVulns}`,
      subtitle: "active vulnerabilities found",
      extra: "Driven by scan output",
      icon: <FileCode className="w-6 h-6" />,
      color: "text-accent",
      bg: "bg-accent/10",
      page: "cbom" as PageId,
    },
    {
      title: "Cyber Rating",
      value: `${score}`,
      subtitle: "/1000",
      extra: total > 0 ? (score >= 700 ? "Elite-PQC" : score >= 400 ? "Standard" : "Legacy") : "Run a scan to view",
      icon: <Star className="w-6 h-6" />,
      color: score >= 700 ? "text-primary" : "text-accent",
      bg: score >= 700 ? "bg-primary/10" : "bg-accent/10",
      page: "rating" as PageId,
    },
  ];

  const inventoryStats = [
    { label: "SSL Certificates", value: `${scanResults.filter((result) => result.certificate).length}`, icon: <Lock className="w-4 h-4" /> },
    { label: "Software/APIs", value: `${scanResults.filter((result) => result.is_api).length}`, icon: <Server className="w-4 h-4" /> },
    { label: "VPN Assets", value: `${scanResults.filter((result) => result.vpn_detected).length}`, icon: <Globe className="w-4 h-4" /> },
    { label: "High Risk", value: `${criticals}`, icon: <Shield className="w-4 h-4" /> },
  ];

  const recentActivity = total > 0
    ? scanResults.slice(0, 4).map((result, index) => ({
        text: `${result.status === "Success" ? "Scanned" : "Failed"}: ${result.endpoint}`,
        time: index === 0 ? "just now" : `${index * 10 + 5} min ago`,
        type: result.score < 50 ? "warning" : "success",
      }))
    : [
        { text: "No scan data available. Run a quick scan from the left panel.", time: "—", type: "info" },
      ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Command Center</h2>
          <p className="text-sm text-muted-foreground">Enterprise Quantum-Proof Security Overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary/10 border border-primary/20">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-mono text-primary">LIVE</span>
          </div>
          <span className="text-xs text-muted-foreground font-mono">Last scan: {total > 0 ? "just now" : "pending"}</span>
        </div>
      </div>

      {scanError && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4 text-sm text-destructive">
          {scanError}
        </div>
      )}

      {total > 0 ? (
        <div className="cyber-panel border border-border p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground">Latest Scan Results</h3>
              <p className="text-xs text-muted-foreground">Integrated backend scan summary from live API</p>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              {isScanning ? "Scanning in progress..." : "Scan complete"}
            </div>
          </div>

          <div className="space-y-3">
            {scanResults.map((result) => (
              <div key={result.endpoint} className="rounded-lg border border-border p-4 bg-secondary/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{result.endpoint}</p>
                    <p className="text-[11px] text-muted-foreground">{result.is_api ? "API asset" : "Network asset"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">{result.grade}</p>
                    <p className="text-[11px] text-muted-foreground">{result.tier}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] text-muted-foreground">
                  <div className="rounded-lg bg-background p-2">Protocol: {result.protocol ?? "Unknown"}</div>
                  <div className="rounded-lg bg-background p-2">Cipher: {result.cipher ?? "Unknown"}</div>
                  <div className="rounded-lg bg-background p-2">Score: {result.score}</div>
                  <div className="rounded-lg bg-background p-2">HSTS: {result.hsts_enabled ? "Yes" : "No"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="cyber-panel border border-border p-5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-accent" />
            <span>No live scan results yet.</span>
          </div>
          <p>Run a quick scan from the left panel and the dashboard will populate with actual findings across all sections.</p>
        </div>
      )}

      <div className="cyber-panel border border-primary/20 p-6 cyber-glow">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full border-4 border-primary/30 flex items-center justify-center bg-primary/5">
            <div className="text-center">
              <span className="text-3xl font-bold text-primary">{score}</span>
              <p className="text-[9px] text-muted-foreground">/1000</p>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground">Consolidated Enterprise Cyber-Rating</h3>
            <p className="text-sm text-muted-foreground mb-3">
              {total > 0 ? (score >= 700 ? "Elite-PQC — Indicates a stronger security posture" : "Standard — Improvement areas identified") : "Run a scan to compute your enterprise rating."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MiniStat label="Total Assets" value={`${total}`} color="text-foreground" />
              <MiniStat label="Critical" value={`${criticals}`} color="text-destructive" />
              <MiniStat label="Vulnerabilities" value={`${totalVulns}`} color="text-accent" />
              <MiniStat label="PQC Ready" value={`${pqcPercent}%`} color="text-primary" />
            </div>
          </div>
          <div className="flex items-center gap-1 text-primary text-sm font-mono">
            <TrendingUp className="w-4 h-4" />
            +42
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <button
            key={card.title}
            onClick={() => onNavigate(card.page)}
            className="cyber-panel border border-border p-5 text-left hover:border-primary/30 transition-all group"
          >
            <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center ${card.color} mb-3 group-hover:scale-110 transition-transform`}>
              {card.icon}
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{card.title}</p>
            <p className={`text-2xl font-bold ${card.color} mt-1`}>{card.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{card.subtitle}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-1">{card.extra}</p>
          </button>
        ))}
      </div>

      <div className="cyber-panel border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-foreground">Assets Inventory</h3>
          <button onClick={() => onNavigate("inventory")} className="text-xs text-primary hover:underline">View All →</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {inventoryStats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
              <div className="text-muted-foreground">{stat.icon}</div>
              <div>
                <p className="text-lg font-bold text-foreground font-mono">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="cyber-panel border border-border p-5">
        <h3 className="text-sm font-bold text-foreground mb-3">Recent Scans & Activity</h3>
        <div className="space-y-2">
          {recentActivity.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2 px-3 rounded bg-secondary/20">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${item.type === "success" ? "bg-primary" : item.type === "warning" ? "bg-accent" : "bg-cyber-strong"}`} />
                <span className="text-xs text-foreground">{item.text}</span>
              </div>
              <span className="text-[10px] text-muted-foreground font-mono">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const MiniStat = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div>
    <p className={`text-lg font-bold font-mono ${color}`}>{value}</p>
    <p className="text-[9px] text-muted-foreground uppercase">{label}</p>
  </div>
);

export default HomePage;

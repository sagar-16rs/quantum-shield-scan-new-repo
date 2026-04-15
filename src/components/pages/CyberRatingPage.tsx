import { useScanContext } from "@/context/scanContext";
import { getScanAssets, getTierColor } from "@/lib/scanUtils";
import { TrendingUp, Shield } from "lucide-react";

const CyberRatingPage = () => {
  const { results, enterpriseScore } = useScanContext();
  const assets = getScanAssets(results);
  const score = enterpriseScore;
  const tier = score >= 700 ? "Elite-PQC" : score >= 400 ? "Standard" : "Legacy";

  const tierDefinitions = [
    { tier: "Tier-1 Elite", security: "Modern best-practice crypto posture", criteria: "TLS 1.2/1.3 only; AES-GCM/ChaCha20; Forward Secrecy (ECDHE); cert >2048-bit; HSTS enabled", action: "Maintain configuration; periodic monitoring", color: "border-primary/30" },
    { tier: "Tier-2 Standard", security: "Acceptable enterprise configuration", criteria: "TLS 1.2 supported; Key >2048-bit; mostly strong ciphers; forward secrecy optional", action: "Improve gradually; disable legacy protocols", color: "border-accent/30" },
    { tier: "Tier-3 Legacy", security: "Weak but still operational", criteria: "TLS 1.0/1.1 enabled; weak ciphers (CBC, 3DES); forward secrecy missing; key 1024-bit", action: "Remediation required; upgrade TLS; rotate certs", color: "border-destructive/30" },
    { tier: "Critical", security: "Insecure / exploitable", criteria: "SSL v2/v3 enabled; key <1024-bit; known vulnerabilities", action: "Immediate action; block/isolate; replace certificates", color: "border-destructive/50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Consolidated Enterprise Cyber-Rating</h2>
        <p className="text-sm text-muted-foreground">Security posture scoring based on NIST PQC recommendations</p>
      </div>

      {/* Hero Score */}
      <div className="cyber-panel border border-primary/20 p-8 cyber-glow text-center">
        <div className="w-32 h-32 rounded-full border-4 border-primary/30 flex items-center justify-center bg-primary/5 mx-auto mb-4">
          <div>
            <span className="text-5xl font-bold text-primary">{score}</span>
            <p className="text-sm text-muted-foreground">/1000</p>
          </div>
        </div>
        <h3 className="text-lg font-bold text-foreground">{tier}</h3>
        <p className="text-sm text-muted-foreground">
          {score >= 700 ? "Indicates a stronger security posture" : "Improvement areas identified in cryptographic controls"}
        </p>
        <div className="flex items-center justify-center gap-1 mt-2 text-primary text-sm font-mono">
          <TrendingUp className="w-4 h-4" /> +42 from last assessment
        </div>
      </div>

      {/* Rating Scale */}
      <div className="cyber-panel border border-border p-5">
        <h4 className="text-sm font-bold text-foreground mb-4">PQC Rating Scale</h4>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Legacy", range: "< 400", color: "text-destructive" },
            { label: "Standard", range: "400 – 700", color: "text-accent" },
            { label: "Elite-PQC", range: "> 700", color: "text-primary" },
          ].map(r => (
            <div key={r.label} className="text-center p-4 rounded-lg bg-secondary/30">
              <p className={`text-lg font-bold ${r.color}`}>{r.label}</p>
              <p className="text-xs text-muted-foreground font-mono mt-1">{r.range}</p>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-3 text-center">Maximum Score after normalisation: 1000</p>
      </div>

      {/* URL Scores Table */}
      <div className="cyber-panel border border-border">
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-bold text-foreground">Individual Asset Scores</h4>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["URL", "PQC Score", "Tier", "TLS", "Key Algorithm", "Forward Secrecy"].map(h => (
                <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id} className="border-b border-border/30 hover:bg-secondary/20">
                <td className="px-3 py-2.5 font-mono text-cyber-strong">{a.endpoint}</td>
                <td className="px-3 py-2.5">
                  <span className={`font-mono font-bold ${
                    a.qviScore >= 800 ? "text-primary" : a.qviScore >= 500 ? "text-accent" : "text-destructive"
                  }`}>{a.qviScore}</span>
                </td>
                <td className="px-3 py-2.5"><span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${getTierColor(a.tier)}`}>{a.tier}</span></td>
                <td className="px-3 py-2.5 font-mono text-foreground">{a.tlsVersion}</td>
                <td className="px-3 py-2.5 font-mono text-muted-foreground">{a.keyAlgorithm}</td>
                <td className="px-3 py-2.5">
                  <span className={`text-[10px] font-bold ${a.forwardSecrecy ? "text-primary" : "text-destructive"}`}>
                    {a.forwardSecrecyGrade}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tier Classification Table */}
      <div className="cyber-panel border border-border">
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" /> Tier Classification Criteria
          </h4>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["Tier", "Security Level", "Compliance Criteria", "Priority/Action"].map(h => (
                <th key={h} className="px-4 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tierDefinitions.map(d => (
              <tr key={d.tier} className={`border-b border-border/30 border-l-2 ${d.color}`}>
                <td className="px-4 py-3 font-bold text-foreground">{d.tier}</td>
                <td className="px-4 py-3 text-foreground">{d.security}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-[300px]">{d.criteria}</td>
                <td className="px-4 py-3 text-muted-foreground">{d.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CyberRatingPage;

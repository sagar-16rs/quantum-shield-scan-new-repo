import { useScanContext } from "@/context/scanContext";
import { getPQCPosture, getScanAssets, getTierColor } from "@/lib/scanUtils";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Shield, CheckCircle, XCircle, ArrowUpCircle } from "lucide-react";

const COLORS = {
  elite: "hsl(142,71%,45%)",
  standard: "hsl(38,92%,50%)",
  legacy: "hsl(0,62%,45%)",
  critical: "hsl(0,84%,60%)",
  strong: "hsl(217,91%,60%)",
};
const tooltipStyle = { background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 };

const PQCPosturePage = () => {
  const { results } = useScanContext();
  const assets = getScanAssets(results);
  const posture = getPQCPosture(results);
  const total = assets.length;
  const eliteCount = posture.Elite;
  const strongCount = posture.Strong;
  const standardCount = posture.Standard;
  const legacyCount = posture.Legacy;
  const criticalCount = posture.Critical;

  const classificationData = [
    { name: "Elite-PQC", value: eliteCount, color: COLORS.elite },
    { name: "Strong", value: strongCount, color: COLORS.strong },
    { name: "Standard", value: standardCount, color: COLORS.standard },
    { name: "Legacy", value: legacyCount, color: COLORS.legacy },
    { name: "Critical", value: criticalCount, color: COLORS.critical },
  ];

  const riskData = [
    { name: "Safe", value: eliteCount + strongCount, color: COLORS.elite },
    { name: "Medium Risk", value: standardCount, color: COLORS.standard },
    { name: "High Risk", value: criticalCount + legacyCount, color: COLORS.critical },
  ];

  const recommendations = [
    "Upgrade to TLS 1.3 with PQC",
    "Implement Kyber for Key Exchange",
    "Update Cryptographic Libraries",
    "Develop PQC Migration Plan",
    "Rotate certificates > 2048-bit to 4096-bit",
    "Enable HSTS on all public-facing assets",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">PQC Compliance Dashboard</h2>
        <p className="text-sm text-muted-foreground">Post-Quantum Cryptography readiness assessment</p>
      </div>

      {/* KPI Bar */}
      <div className="grid grid-cols-4 gap-3">
        <div className="cyber-panel border border-primary/20 p-4 text-center cyber-glow">
          <p className="text-2xl font-bold text-primary font-mono">{total > 0 ? Math.round((eliteCount / total) * 100) : 0}%</p>
          <p className="text-[9px] text-muted-foreground uppercase">Elite-PQC Ready</p>
        </div>
        <div className="cyber-panel border border-border p-4 text-center">
          <p className="text-2xl font-bold text-cyber-strong font-mono">{total > 0 ? Math.round(((eliteCount + strongCount) / total) * 100) : 0}%</p>
          <p className="text-[9px] text-muted-foreground uppercase">PQC Ready</p>
        </div>
        <div className="cyber-panel border border-border p-4 text-center">
          <p className="text-2xl font-bold text-accent font-mono">{total > 0 ? Math.round((standardCount / total) * 100) : 0}%</p>
          <p className="text-[9px] text-muted-foreground uppercase">Standard</p>
        </div>
        <div className="cyber-panel border border-destructive/20 p-4 text-center">
          <p className="text-2xl font-bold text-destructive font-mono">{criticalCount + legacyCount}</p>
          <p className="text-[9px] text-muted-foreground uppercase">Critical Apps</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Classification Grade */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Assets by Classification Grade</h4>
          <div className="grid grid-cols-5 gap-2 mb-4">
            {classificationData.map(d => (
              <div key={d.name} className="text-center">
                <p className="text-xl font-bold font-mono" style={{ color: d.color }}>{d.value}</p>
                <p className="text-[8px] text-muted-foreground uppercase">{d.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Application Status */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Application Status</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={classificationData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                {classificationData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {classificationData.map(d => (
              <div key={d.name} className="flex justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-mono text-foreground">{total > 0 ? `${Math.round((d.value / total) * 100)}%` : "0%"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Overview */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Risk Overview</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={riskData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                {riskData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {riskData.map(d => (
              <div key={d.name} className="flex justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-mono text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PQC Support Table */}
      <div className="cyber-panel border border-border">
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-bold text-foreground">Asset PQC Support Status</h4>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["Asset Name", "IP", "Tier", "PQC Support", "PQC Algorithms", "Key Exchange", "Recommendation"].map(h => (
                <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {assets.map(a => (
              <tr key={a.id} className="border-b border-border/30 hover:bg-secondary/20">
                <td className="px-3 py-2.5 font-mono text-foreground">{a.endpoint}</td>
                <td className="px-3 py-2.5 font-mono text-muted-foreground">{a.ip}</td>
                <td className="px-3 py-2.5"><span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${getTierColor(a.tier)}`}>{a.tier}</span></td>
                <td className="px-3 py-2.5">
                  {a.pqcReadiness !== "Not PQC Ready" ? (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive" />
                  )}
                </td>
                <td className="px-3 py-2.5 font-mono text-[9px] text-muted-foreground">{a.pqcAlgorithms.join(", ") || "—"}</td>
                <td className="px-3 py-2.5 font-mono text-foreground text-[10px]">{a.keyAlgorithm}</td>
                <td className="px-3 py-2.5 text-[10px] text-muted-foreground max-w-[200px] truncate">{a.recommendation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recommendations */}
      <div className="cyber-panel border border-primary/20 p-5">
        <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
          <ArrowUpCircle className="w-4 h-4 text-primary" /> Improvement Recommendations
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {recommendations.map((rec, i) => (
            <div key={i} className="flex items-center gap-2 p-3 rounded-md bg-secondary/30">
              <Shield className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="text-xs text-foreground">{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PQCPosturePage;

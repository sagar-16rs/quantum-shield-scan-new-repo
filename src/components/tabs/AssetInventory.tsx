import { mockAssets, getTierColor } from "@/data/mockScanData";
import { Shield, Lock, AlertTriangle, Eye } from "lucide-react";

const AssetInventory = () => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            {["Endpoint", "IP", "Tier", "TLS", "Cipher", "Score", "QVI", "PQC", "PFS", "HSTS", "Vulns"].map(h => (
              <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mockAssets.map((asset) => (
            <tr key={asset.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
              <td className="px-3 py-3 font-mono text-foreground">{asset.endpoint}</td>
              <td className="px-3 py-3 font-mono text-muted-foreground text-xs">{asset.ip}</td>
              <td className="px-3 py-3">
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${getTierColor(asset.tier)}`}>
                  {asset.tier}
                </span>
              </td>
              <td className="px-3 py-3 font-mono text-xs text-foreground">{asset.tlsVersion}</td>
              <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{asset.cipher}</td>
              <td className="px-3 py-3 font-mono font-bold text-foreground">{asset.scoreV1}</td>
              <td className={`px-3 py-3 font-mono font-bold ${
                asset.qviScore >= 800 ? "text-primary" :
                asset.qviScore >= 600 ? "text-cyber-strong" :
                asset.qviScore >= 500 ? "text-accent" :
                "text-destructive"
              }`}>{asset.qviScore}</td>
              <td className="px-3 py-3">
                <span className={`text-[10px] font-mono ${
                  asset.pqcReadiness === "Fully Quantum Safe" ? "text-primary" :
                  asset.pqcReadiness === "PQC Ready" ? "text-cyber-strong" :
                  "text-destructive"
                }`}>
                  {asset.pqcReadiness === "Fully Quantum Safe" ? "✓ QSafe" :
                   asset.pqcReadiness === "PQC Ready" ? "◐ Ready" : "✗ None"}
                </span>
              </td>
              <td className="px-3 py-3">
                {asset.forwardSecrecy ? (
                  <Lock className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                )}
              </td>
              <td className="px-3 py-3">
                {asset.hsts ? (
                  <Shield className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <span className="text-[10px] text-destructive">OFF</span>
                )}
              </td>
              <td className="px-3 py-3">
                {asset.vulnerabilities.length > 0 ? (
                  <span className="flex items-center gap-1 text-destructive text-xs font-mono">
                    <AlertTriangle className="w-3 h-3" />
                    {asset.vulnerabilities.length}
                  </span>
                ) : (
                  <span className="text-[10px] text-primary">Clean</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssetInventory;

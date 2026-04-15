import { mockAssets, getTierColor, type TierLevel } from "@/data/mockScanData";
import { motion } from "framer-motion";

const AttackSurfaceMap = () => {
  // Group by Tier -> TLS Version -> Endpoints
  const tierGroups = mockAssets.reduce((acc, asset) => {
    if (!acc[asset.tier]) acc[asset.tier] = {};
    if (!acc[asset.tier][asset.tlsVersion]) acc[asset.tier][asset.tlsVersion] = [];
    acc[asset.tier][asset.tlsVersion].push(asset);
    return acc;
  }, {} as Record<string, Record<string, typeof mockAssets>>);

  const tierOrder: TierLevel[] = ["Elite", "Strong", "Standard", "Critical", "Legacy"];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Hierarchical view: <span className="font-mono text-foreground">Tier → TLS Version → Endpoint</span>. Colors indicate risk level.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {tierOrder.map((tier) => {
          const tlsGroups = tierGroups[tier];
          if (!tlsGroups) return null;
          return (
            <motion.div
              key={tier}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`cyber-panel border p-4 ${
                tier === "Elite" ? "border-primary/30" :
                tier === "Strong" ? "border-cyber-strong/30" :
                tier === "Standard" ? "border-accent/30" :
                "border-destructive/30"
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${getTierColor(tier)}`}>
                  {tier}
                </span>
                <span className="text-xs text-muted-foreground">
                  {Object.values(tlsGroups).flat().length} asset(s)
                </span>
              </div>
              {Object.entries(tlsGroups).map(([tls, assets]) => (
                <div key={tls} className="ml-3 mb-2">
                  <p className="text-xs font-mono text-muted-foreground mb-1">└─ {tls}</p>
                  {assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="ml-6 flex items-center justify-between py-1.5 px-3 rounded bg-secondary/30 mb-1"
                    >
                      <span className="text-sm font-mono text-foreground">{asset.endpoint}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-muted-foreground">{asset.cipher}</span>
                        <span className={`text-xs font-bold font-mono ${
                          asset.qviScore >= 800 ? "text-primary" :
                          asset.qviScore >= 600 ? "text-cyber-strong" :
                          asset.qviScore >= 500 ? "text-accent" :
                          "text-destructive"
                        }`}>
                          {asset.qviScore}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AttackSurfaceMap;

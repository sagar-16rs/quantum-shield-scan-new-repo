import { Shield, Server, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { getEnterpriseScore, getCriticalCount, mockAssets } from "@/data/mockScanData";

const KPIHeader = () => {
  const score = getEnterpriseScore();
  const criticals = getCriticalCount();
  const totalAssets = mockAssets.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <KPICard
        title="Global PQC Score"
        value={`${score}`}
        subtitle="/1000"
        delta={+42}
        icon={<Shield className="w-5 h-5" />}
        variant={score >= 700 ? "elite" : score >= 500 ? "standard" : "critical"}
      />
      <KPICard
        title="Total Assets Scanned"
        value={`${totalAssets}`}
        subtitle="endpoints"
        delta={+2}
        icon={<Server className="w-5 h-5" />}
        variant="strong"
      />
      <KPICard
        title="Critical Vulnerabilities"
        value={`${criticals}`}
        subtitle="require action"
        delta={-1}
        icon={<AlertTriangle className="w-5 h-5" />}
        variant="critical"
      />
    </div>
  );
};

type Variant = "elite" | "strong" | "standard" | "critical";

const variantStyles: Record<Variant, string> = {
  elite: "border-primary/30 cyber-glow",
  strong: "border-cyber-strong/30",
  standard: "border-accent/30 cyber-glow-amber",
  critical: "border-destructive/30 cyber-glow-red",
};

const variantIcon: Record<Variant, string> = {
  elite: "text-primary bg-primary/10",
  strong: "text-cyber-strong bg-cyber-strong/10",
  standard: "text-accent bg-accent/10",
  critical: "text-destructive bg-destructive/10",
};

const KPICard = ({
  title, value, subtitle, delta, icon, variant,
}: {
  title: string; value: string; subtitle: string; delta: number; icon: React.ReactNode; variant: Variant;
}) => (
  <div className={`cyber-panel p-5 border ${variantStyles[variant]}`}>
    <div className="flex items-start justify-between mb-3">
      <div className={`w-9 h-9 rounded-md flex items-center justify-center ${variantIcon[variant]}`}>
        {icon}
      </div>
      <div className={`flex items-center gap-1 text-xs font-mono ${delta >= 0 ? "text-primary" : "text-destructive"}`}>
        {delta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {delta >= 0 ? "+" : ""}{delta}
      </div>
    </div>
    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-bold text-foreground">{value}</span>
      <span className="text-sm text-muted-foreground">{subtitle}</span>
    </div>
  </div>
);

export default KPIHeader;

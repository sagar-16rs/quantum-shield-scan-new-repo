import { useState, useMemo } from "react";
import { useScanContext } from "@/context/scanContext";
import { getScanAssets, getRiskColor, getTierColor, getHostname } from "@/lib/scanUtils";
import { Shield, Lock, AlertTriangle, Search, Plus, Radar } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = {
  primary: "hsl(142, 71%, 45%)",
  strong: "hsl(217, 91%, 60%)",
  accent: "hsl(38, 92%, 50%)",
  destructive: "hsl(0, 84%, 60%)",
  muted: "hsl(215, 20%, 55%)",
};

const AssetInventoryPage = () => {
  const { results } = useScanContext();
  const [searchTerm, setSearchTerm] = useState("");

  const assets = useMemo(() => getScanAssets(results), [results]);

  const typeDistribution = [
    { name: "Web Apps", value: assets.filter((a) => a.type === "Web App").length },
    { name: "APIs", value: assets.filter((a) => a.type === "API").length },
    { name: "Servers", value: assets.filter((a) => a.type === "Server").length },
    { name: "Gateways", value: assets.filter((a) => a.type === "Gateway").length },
    { name: "Load Balancers", value: assets.filter((a) => a.type === "Load Balancer").length },
  ];

  const riskDistribution = [
    { name: "Critical", value: assets.filter((a) => a.risk === "Critical").length, color: COLORS.destructive },
    { name: "High", value: assets.filter((a) => a.risk === "High").length, color: COLORS.accent },
    { name: "Medium", value: assets.filter((a) => a.risk === "Medium").length, color: COLORS.strong },
    { name: "Low", value: assets.filter((a) => a.risk === "Low").length, color: COLORS.primary },
  ];

  const certExpiry = [
    { name: "0-30d", value: assets.filter((a) => a.certStatus === "Expiring").length },
    { name: "30-60d", value: 0 },
    { name: "60-90d", value: 0 },
    { name: ">90d", value: assets.filter((a) => a.certStatus === "Valid").length },
  ];

  const filtered = assets.filter(
    (a) =>
      a.endpoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.ip.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const nameservers = assets
    .filter((asset) => asset.ip !== "Unknown")
    .reduce<Record<string, { hostname: string; type: string; ip: string; ipv6: string; ttl: string }>>((acc, asset) => {
      const hostname = getHostname(asset.endpoint);
      if (!acc[hostname]) {
        acc[hostname] = {
          hostname,
          type: "A",
          ip: asset.ip,
          ipv6: asset.ipv6 || "Unknown",
          ttl: "3600",
        };
      }
      return acc;
    }, {} as Record<string, { hostname: string; type: string; ip: string; ipv6: string; ttl: string }>);

  const cryptoOverview = assets.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Asset Inventory</h2>
          <p className="text-sm text-muted-foreground">Comprehensive view of all scanned assets</p>
        </div>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { label: "Total Assets", value: `${assets.length}` },
          { label: "Public Web Apps", value: `${assets.filter((a) => a.type === "Web App").length}` },
          { label: "APIs", value: `${assets.filter((a) => a.type === "API").length}` },
          { label: "Servers", value: `${assets.filter((a) => a.type === "Server").length}` },
          { label: "Expiring Certs", value: `${assets.filter((a) => a.certStatus === "Expiring").length}` },
          { label: "High Risk", value: `${assets.filter((a) => a.risk === "Critical" || a.risk === "High").length}` },
        ].map((kpi) => (
          <div key={kpi.label} className="cyber-panel border border-border p-3 text-center">
            <p className="text-xl font-bold text-foreground font-mono">{kpi.value}</p>
            <p className="text-[9px] text-muted-foreground uppercase">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Asset Type Distribution</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={typeDistribution} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                {typeDistribution.map((_, i) => (
                  <Cell key={i} fill={[COLORS.primary, COLORS.strong, COLORS.accent, COLORS.destructive, COLORS.muted][i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {typeDistribution.map((d) => (
              <div key={d.name} className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">{d.name}</span>
                <span className="font-mono text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Asset Risk Distribution</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                {riskDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {riskDistribution.map((d) => (
              <div key={d.name} className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">{d.name}</span>
                <span className="font-mono text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Certificate Expiry Timeline</h4>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={certExpiry}>
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "hsl(215,20%,55%)" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Bar dataKey="value" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
              <Tooltip contentStyle={{ background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">IP Version Breakdown</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={[{ name: "IPv4", value: 86 }, { name: "IPv6", value: 14 }]} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                <Cell fill={COLORS.strong} />
                <Cell fill={COLORS.accent} />
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2 text-[10px]">
            <span className="text-cyber-strong">IPv4 86%</span>
            <span className="text-accent">IPv6 14%</span>
          </div>
        </div>
      </div>

      <div className="cyber-panel border border-border">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Asset Inventory</h3>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary/15 text-primary text-xs font-medium">
              <Plus className="w-3 h-3" /> Add Asset
            </button>
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-secondary text-foreground text-xs font-medium">
              <Radar className="w-3 h-3" /> Scan All
            </button>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="pl-7 pr-3 py-1.5 rounded-md bg-secondary border border-border text-xs text-foreground w-40 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                {['Asset Name', 'URL', 'IPv4', 'IPv6', 'Type', 'Owner', 'Risk', 'Cert', 'Key', 'Last Scan'].map((h) => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((asset) => (
                <tr key={asset.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                  <td className="px-3 py-2.5 font-mono text-xs text-foreground">{asset.endpoint}</td>
                  <td className="px-3 py-2.5 text-xs text-cyber-strong font-mono truncate max-w-[160px]">{asset.url}</td>
                  <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{asset.ip}</td>
                  <td className="px-3 py-2.5 font-mono text-[9px] text-muted-foreground truncate max-w-[140px]">{asset.ipv6}</td>
                  <td className="px-3 py-2.5 text-xs text-foreground">{asset.type}</td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">{asset.owner}</td>
                  <td className="px-3 py-2.5">
                    <span className={`text-xs font-semibold ${getRiskColor(asset.risk)}`}>{asset.risk}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`text-[10px] font-mono ${asset.certStatus === "Valid" ? "text-primary" : asset.certStatus === "Expiring" ? "text-accent" : "text-destructive"}`}>{asset.certStatus}</span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-foreground">{asset.certKeySize}-bit</td>
                  <td className="px-3 py-2.5 text-[10px] text-muted-foreground">2 hrs ago</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cyber-panel border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-foreground">Nameserver Records</h4>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono">Domain: Company.com</span>
              <button className="px-2 py-1 rounded bg-primary/15 text-primary text-[10px] font-medium">Resolve</button>
            </div>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {['Hostname', 'Type', 'IP Address', 'IPv6', 'TTL'].map((h) => (
                  <th key={h} className="px-2 py-2 text-[9px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {nameservers.length > 0 ? nameservers.map((ns, i) => (
                <tr key={i} className="border-b border-border/30">
                  <td className="px-2 py-2 font-mono text-foreground">{ns.hostname}</td>
                  <td className="px-2 py-2 text-cyber-strong">{ns.type}</td>
                  <td className="px-2 py-2 font-mono text-muted-foreground">{ns.ip}</td>
                  <td className="px-2 py-2 font-mono text-muted-foreground text-[9px]">{ns.ipv6}</td>
                  <td className="px-2 py-2 font-mono text-muted-foreground">{ns.ttl}</td>
                </tr>
              )) : (
                <tr className="border-b border-border/30">
                  <td colSpan={5} className="px-2 py-3 text-xs text-muted-foreground">Run a scan to populate nameserver records.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="cyber-panel border border-border p-4">
          <h4 className="text-sm font-bold text-foreground mb-3">Crypto & Security Overview</h4>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {['Asset', 'Key Length', 'Cipher Suite', 'TLS', 'CA', 'Time'].map((h) => (
                  <th key={h} className="px-2 py-2 text-[9px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cryptoOverview.length > 0 ? cryptoOverview.map((a) => (
                <tr key={a.id} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-2 py-2 font-mono text-foreground">{a.endpoint}</td>
                  <td className="px-2 py-2 font-mono text-muted-foreground">{a.certKeySize}-bit</td>
                  <td className="px-2 py-2 font-mono text-[9px] text-muted-foreground">{a.cipher}</td>
                  <td className="px-2 py-2 font-mono text-foreground">{a.tlsVersion.replace("TLS ", "")}</td>
                  <td className="px-2 py-2 text-muted-foreground">{a.certIssuer}</td>
                  <td className="px-2 py-2 text-muted-foreground">10 min ago</td>
                </tr>
              )) : (
                <tr className="border-b border-border/30">
                  <td colSpan={6} className="px-2 py-3 text-xs text-muted-foreground">Run a scan to view crypto inventory.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AssetInventoryPage;

import { FileJson, FileSpreadsheet } from "lucide-react";
import { useScanContext } from "@/context/scanContext";
import { getScanAssets, getCBOMStats } from "@/lib/scanUtils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(142,71%,45%)", "hsl(217,91%,60%)", "hsl(38,92%,50%)", "hsl(0,84%,60%)", "hsl(215,20%,55%)"];
const tooltipStyle = { background: "hsl(217,33%,14%)", border: "1px solid hsl(217,33%,22%)", borderRadius: 8, fontSize: 11 };

const CBOMPage = () => {
  const { results } = useScanContext();
  const assets = getScanAssets(results);
  const cbomStats = getCBOMStats(results);

  const keyLengthDistribution = assets.reduce<Record<string, number>>((acc, asset) => {
    const keyLen = `${asset.certKeySize}-bit`;
    acc[keyLen] = (acc[keyLen] || 0) + 1;
    return acc;
  }, {});

  const cipherUsageData = assets.reduce<Record<string, number>>((acc, asset) => {
    const cipher = asset.cipher || "Unknown";
    acc[cipher] = (acc[cipher] || 0) + 1;
    return acc;
  }, {});

  const topCAData = assets.reduce<Record<string, number>>((acc, asset) => {
    const issuer = asset.certIssuer || "Unknown";
    acc[issuer] = (acc[issuer] || 0) + 1;
    return acc;
  }, {});

  const keyLengthDistributionArray = Object.entries(keyLengthDistribution).map(([name, value]) => ({ name, value }));
  const cipherUsageArray = Object.entries(cipherUsageData).map(([name, value]) => ({ name, value }));
  const topCAArray = Object.entries(topCAData).map(([name, value]) => ({ name, value }));

  const handleDownloadJSON = () => {
    const cbom = {
      version: "1.0",
      generatedAt: new Date().toISOString(),
      standard: "CERT-In Annexure-A",
      assets: assets.map((a) => ({
        endpoint: a.endpoint,
        ip: a.ip,
        tls: a.tlsVersion,
        cipher: a.cipher,
        keySize: a.keySize,
        pqcReadiness: a.pqcReadiness,
        pqcAlgorithms: a.pqcAlgorithms,
        qviScore: a.qviScore,
        tier: a.tier,
        forwardSecrecy: a.forwardSecrecy,
        hsts: a.hsts,
        vulnerabilities: a.vulnerabilities,
        certificate: { subject: a.certSubject, issuer: a.certIssuer, expiry: a.certExpiry, keySize: a.certKeySize },
      })),
    };
    const blob = new Blob([JSON.stringify(cbom, null, 2)], { type: "application/json" });
    downloadBlob(blob, "cbom-export.json");
  };

  const handleDownloadCSV = () => {
    const headers = ["Endpoint","IP","TLS","Cipher","KeySize","Tier","ScoreV1","QVI","PQC","ForwardSecrecy","HSTS","Vulnerabilities"];
    const rows = assets.map((a) =>
      [a.endpoint, a.ip, a.tlsVersion, a.cipher, a.keySize, a.tier, a.scoreV1, a.qviScore, a.pqcReadiness, a.forwardSecrecy, a.hsts, a.vulnerabilities.length].join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv" });
    downloadBlob(blob, "cbom-export.csv");
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Cryptographic Bill of Materials</h2>
        <p className="text-sm text-muted-foreground">CERT-In Annexure-A Compliant CBOM Dashboard</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: "Total Applications", value: cbomStats.totalApplications },
          { label: "Sites Surveyed", value: cbomStats.sitesSurveyed },
          { label: "Active Certificates", value: cbomStats.activeCertificates },
          { label: "Weak Cryptography", value: cbomStats.weakCryptography },
          { label: "Certificate Issues", value: cbomStats.certificateIssues },
        ].map((kpi) => (
          <div key={kpi.label} className="cyber-panel border border-border p-4 text-center">
            <p className="text-2xl font-bold text-foreground font-mono">{kpi.value}</p>
            <p className="text-[9px] text-muted-foreground uppercase mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Key Length */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Key Length Distribution</h4>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={keyLengthDistributionArray} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: "hsl(215,20%,55%)" }} width={70} axisLine={false} tickLine={false} />
              <Bar dataKey="value" fill="hsl(142,71%,45%)" radius={[0, 4, 4, 0]} />
              <Tooltip contentStyle={tooltipStyle} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Cipher Usage */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Cipher Usage</h4>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={cipherUsageArray} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 7, fill: "hsl(215,20%,55%)" }} width={120} axisLine={false} tickLine={false} />
              <Bar dataKey="value" fill="hsl(217,91%,60%)" radius={[0, 4, 4, 0]} />
              <Tooltip contentStyle={tooltipStyle} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top CAs */}
        <div className="cyber-panel border border-border p-4">
          <h4 className="text-xs font-semibold text-foreground mb-3">Top Certificate Authorities</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={topCAArray} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                {topCAArray.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {topCAArray.map((d, i) => (
              <div key={d.name} className="flex justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-mono text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CBOM Detail Table */}
      <div className="cyber-panel border border-border">
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-bold text-foreground">Cryptographic Inventory</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Application", "Key Length", "Cipher", "Certificate Authority"].map(h => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-3 py-2.5 font-mono text-foreground">{a.endpoint}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{a.certKeySize}-bit</td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{a.cipher}</td>
                  <td className="px-3 py-2.5 text-foreground">{a.certIssuer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button onClick={handleDownloadJSON} className="cyber-panel border border-primary/30 p-6 text-center hover:bg-primary/5 transition-colors group">
          <FileJson className="w-10 h-10 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
          <p className="font-bold text-foreground text-sm">Download JSON</p>
          <p className="text-[10px] text-muted-foreground mt-1">SIEM Format</p>
        </button>
        <button onClick={handleDownloadCSV} className="cyber-panel border border-accent/30 p-6 text-center hover:bg-accent/5 transition-colors group">
          <FileSpreadsheet className="w-10 h-10 text-accent mx-auto mb-3 group-hover:scale-110 transition-transform" />
          <p className="font-bold text-foreground text-sm">Download CSV</p>
          <p className="text-[10px] text-muted-foreground mt-1">Auditor Format</p>
        </button>
      </div>
    </div>
  );
};

export default CBOMPage;

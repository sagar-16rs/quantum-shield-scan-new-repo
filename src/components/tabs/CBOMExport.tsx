import { FileJson, FileSpreadsheet, Shield, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockAssets } from "@/data/mockScanData";

const CBOMExport = () => {
  const handleDownloadJSON = () => {
    const cbom = {
      version: "1.0",
      generatedAt: new Date().toISOString(),
      standard: "CERT-In Annexure-A",
      assets: mockAssets.map((a) => ({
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
        certificate: {
          subject: a.certSubject,
          issuer: a.certIssuer,
          expiry: a.certExpiry,
          keySize: a.certKeySize,
        },
      })),
    };
    const blob = new Blob([JSON.stringify(cbom, null, 2)], { type: "application/json" });
    downloadBlob(blob, "cbom-export.json");
  };

  const handleDownloadCSV = () => {
    const headers = ["Endpoint", "IP", "TLS", "Cipher", "KeySize", "Tier", "ScoreV1", "QVI", "PQC", "ForwardSecrecy", "HSTS", "Vulnerabilities"];
    const rows = mockAssets.map((a) =>
      [a.endpoint, a.ip, a.tlsVersion, a.cipher, a.keySize, a.tier, a.scoreV1, a.qviScore, a.pqcReadiness, a.forwardSecrecy, a.hsts, a.vulnerabilities.length].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    downloadBlob(blob, "cbom-export.csv");
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="cyber-panel border border-border p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Shield className="w-7 h-7 text-primary" />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-2">
          CBOM — Cryptographic Bill of Materials
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Export compliant with <span className="font-mono text-foreground">CERT-In Annexure-A</span> standards.
          Includes full cryptographic inventory for audit and SIEM ingestion.
        </p>
        <div className="flex items-center justify-center gap-2 text-xs text-primary">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>{mockAssets.length} assets ready for export</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={handleDownloadJSON}
          className="cyber-panel border border-primary/30 p-6 text-center hover:bg-primary/5 transition-colors group"
        >
          <FileJson className="w-10 h-10 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
          <p className="font-bold text-foreground text-sm">Download JSON</p>
          <p className="text-[10px] text-muted-foreground mt-1">SIEM Format</p>
        </button>

        <button
          onClick={handleDownloadCSV}
          className="cyber-panel border border-accent/30 p-6 text-center hover:bg-accent/5 transition-colors group"
        >
          <FileSpreadsheet className="w-10 h-10 text-accent mx-auto mb-3 group-hover:scale-110 transition-transform" />
          <p className="font-bold text-foreground text-sm">Download CSV</p>
          <p className="text-[10px] text-muted-foreground mt-1">Auditor Format</p>
        </button>
      </div>
    </div>
  );
};

export default CBOMExport;

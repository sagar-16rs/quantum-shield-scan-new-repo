import type { ScanResult } from "@/types/scan";

export interface ReportConfig {
  type: "Executive Summary Report" | "Technical Deep Dive" | "Compliance Report" | "PQC Migration Status";
  recipients?: string;
  sections: {
    discovery: boolean;
    inventory: boolean;
    cbom: boolean;
    pqcPosture: boolean;
    cyberRating: boolean;
  };
  assetFilter?: "All Assets" | "Critical Assets Only" | "Public-Facing Only";
  deliveryOptions: {
    email: boolean;
    emailAddress?: string;
    saveToLocation: boolean;
    downloadLink: boolean;
    slack?: boolean;
  };
  format?: "PDF" | "DOCX" | "HTML";
  includeCharts?: boolean;
  passwordProtect?: boolean;
}

export function generateReport(results: ScanResult[], config: ReportConfig): Blob {
  const timestamp = new Date().toISOString();
  const reportData = {
    generatedAt: timestamp,
    type: config.type,
    totalAssets: results.length,
    summary: {
      totalAssets: results.length,
      apiAssets: results.filter((r) => r.is_api).length,
      highRiskAssets: results.filter((r) => r.score < 50).length,
      criticalAssets: results.filter((r) => r.score < 30).length,
      averageScore: Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length || 0),
      enterpriseScore: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.qvi_score, 0) / results.length || 0) : 0,
    },
    certificates: {
      total: results.filter((r) => r.certificate).length,
      expiring: results.filter((r) => r.certificate && new Date(r.certificate.valid_until) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length,
    },
    pqc: {
      ready: results.filter((r) => r.pqc_label === "PQC Ready" || r.pqc_label === "Fully Quantum Safe").length,
      notReady: results.filter((r) => r.pqc_label === "Not PQC Ready").length,
      requiresUpgrade: results.filter((r) => r.pqc_label === "Requires PQC Upgrade").length,
    },
    vulnerabilities: {
      total: results.reduce((sum, r) => sum + r.vulnerabilities.length, 0),
      byEndpoint: results
        .filter((r) => r.vulnerabilities.length > 0)
        .map((r) => ({
          endpoint: r.endpoint,
          count: r.vulnerabilities.length,
          vulnerabilities: r.vulnerabilities,
        })),
    },
    recommendations: {
      total: results.reduce((sum, r) => sum + r.recommendations.length, 0),
      unique: [...new Set(results.flatMap((r) => r.recommendations))],
    },
    details: config.sections.discovery || config.sections.inventory ? results : [],
  };

  const htmlContent = generateHTML(reportData, config);
  return new Blob([htmlContent], { type: "text/html" });
}

function generateHTML(reportData: any, config: ReportConfig): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Security Report - ${new Date(reportData.generatedAt).toLocaleDateString()}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0a0e27; color: #e0e0e0; padding: 40px; }
    .container { max-width: 900px; margin: 0 auto; background: #0f1419; border: 1px solid #1e3a8a; border-radius: 8px; padding: 40px; }
    h1 { color: #22c55e; margin-bottom: 10px; font-size: 28px; }
    h2 { color: #3b82f6; margin-top: 30px; margin-bottom: 15px; font-size: 20px; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; }
    h3 { color: #60a5fa; margin-top: 15px; margin-bottom: 10px; font-size: 16px; }
    .header { border-bottom: 2px solid #22c55e; padding-bottom: 20px; margin-bottom: 30px; }
    .timestamp { color: #888; font-size: 12px; margin-top: 10px; }
    .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
    .metric { background: #1a1f3a; border: 1px solid #3b82f6; border-radius: 6px; padding: 15px; text-align: center; }
    .metric-value { font-size: 24px; font-weight: bold; color: #22c55e; }
    .metric-label { font-size: 12px; color: #888; margin-top: 5px; text-transform: uppercase; }
    .metric.critical .metric-value { color: #ef4444; }
    .metric.warning .metric-value { color: #f97316; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 13px; }
    th { background: #1e3a8a; color: #22c55e; padding: 10px; text-align: left; font-weight: 600; }
    td { border-bottom: 1px solid #1e3a8a; padding: 10px; }
    tr:hover { background: #1a1f3a; }
    .status-critical { color: #ef4444; font-weight: bold; }
    .status-high { color: #f97316; font-weight: bold; }
    .status-medium { color: #eab308; }
    .status-low { color: #22c55e; }
    .section { background: #1a1f3a; border-left: 3px solid #3b82f6; padding: 15px; margin: 15px 0; border-radius: 4px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #1e3a8a; font-size: 11px; color: #666; text-align: center; }
    @media print { body { padding: 0; } .container { border: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🛡️ Quantum Shield Security Report</h1>
      <p style="color: #888; margin-top: 5px;">${config.type}</p>
      <div class="timestamp">Generated: ${new Date(reportData.generatedAt).toLocaleString()}</div>
    </div>

    <h2>Executive Summary</h2>
    <div class="metrics">
      <div class="metric">
        <div class="metric-value">${reportData.summary.totalAssets}</div>
        <div class="metric-label">Total Assets</div>
      </div>
      <div class="metric">
        <div class="metric-value">${reportData.summary.highRiskAssets}</div>
        <div class="metric-label">High Risk</div>
      </div>
      <div class="metric">
        <div class="metric-value">${reportData.summary.enterpriseScore}</div>
        <div class="metric-label">Enterprise Score</div>
      </div>
    </div>

    ${reportData.summary.apiAssets > 0 ? `
    <h2>Asset Distribution</h2>
    <div class="metrics">
      <div class="metric">
        <div class="metric-value">${reportData.summary.apiAssets}</div>
        <div class="metric-label">API Assets</div>
      </div>
      <div class="metric">
        <div class="metric-value">${reportData.certificates.total}</div>
        <div class="metric-label">Certificates</div>
      </div>
      <div class="metric">
        <div class="metric-value">${reportData.vulnerabilities.total}</div>
        <div class="metric-label">Vulnerabilities</div>
      </div>
    </div>
    ` : ""}

    <h2>PQC Readiness</h2>
    <div class="metrics">
      <div class="metric">
        <div class="metric-value" style="color: #22c55e;">${reportData.pqc.ready}</div>
        <div class="metric-label">PQC Ready</div>
      </div>
      <div class="metric critical">
        <div class="metric-value">${reportData.pqc.notReady}</div>
        <div class="metric-label">Not Ready</div>
      </div>
      <div class="metric warning">
        <div class="metric-value">${reportData.pqc.requiresUpgrade}</div>
        <div class="metric-label">Requires Upgrade</div>
      </div>
    </div>

    ${reportData.vulnerabilities.total > 0 ? `
    <h2>Vulnerability Summary</h2>
    <p>Total vulnerabilities found: <strong>${reportData.vulnerabilities.total}</strong></p>
    ${reportData.vulnerabilities.byEndpoint.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Endpoint</th>
          <th>Vulnerability Count</th>
          <th>Types</th>
        </tr>
      </thead>
      <tbody>
        ${reportData.vulnerabilities.byEndpoint.map(item => `
          <tr>
            <td>${item.endpoint}</td>
            <td class="status-critical">${item.count}</td>
            <td>${item.vulnerabilities.slice(0, 2).join(", ")}${item.vulnerabilities.length > 2 ? "..." : ""}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    ` : ""}
    ` : ""}

    ${reportData.recommendations.unique.length > 0 ? `
    <h2>Recommendations</h2>
    <div style="padding: 15px; background: #1a1f3a; border-radius: 6px;">
      <ol style="margin-left: 20px;">
        ${reportData.recommendations.unique.slice(0, 10).map(rec => `<li style="margin: 8px 0;">${rec}</li>`).join("")}
      </ol>
    </div>
    ` : ""}

    <h2>Certificates & Expiry</h2>
    <div class="metrics">
      <div class="metric">
        <div class="metric-value">${reportData.certificates.total}</div>
        <div class="metric-label">Total Certs</div>
      </div>
      <div class="metric ${reportData.certificates.expiring > 0 ? "warning" : ""}">
        <div class="metric-value">${reportData.certificates.expiring}</div>
        <div class="metric-label">Expiring (30d)</div>
      </div>
    </div>

    <div class="footer">
      <p>This report was automatically generated by Quantum Shield Suite</p>
      <p>For more information, visit your security dashboard</p>
    </div>
  </div>
</body>
</html>
  `;
}

export function downloadReport(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
}

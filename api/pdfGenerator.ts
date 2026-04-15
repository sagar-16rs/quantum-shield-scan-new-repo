import path from "path";
import fs from "fs";
import { jsPDF } from "jspdf";

// Create reports directory if it doesn't exist
const reportsDir = path.join(process.cwd(), "scan_logs", "reports");
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

export function generatePDFReport(
  reportData: {
    type: string;
    title: string;
    scanInfo: any;
    results: any[];
    summary: string;
    metrics: any;
  },
  filename?: string
): { filePath: string; filename: string } {
  // Create PDF instance
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  let yPosition = 20;
  const margin = 15;
  const maxLineWidth = pageWidth - 2 * margin;

  // Helper function to add text with wrapping
  function addText(text: string, x = margin, size = 12, color = [0, 0, 0], bold = false) {
    pdf.setFontSize(size);
    pdf.setTextColor(color[0], color[1], color[2]);
    if (bold) pdf.setFont(undefined, "bold");
    else pdf.setFont(undefined, "normal");

    const lines = pdf.splitTextToSize(text, maxLineWidth - margin);
    lines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(line, x, yPosition);
      yPosition += 8;
    });
  }

  // Title
  addText(reportData.title || "Cybersecurity Scan Report", margin, 20, [0, 51, 102], true);
  yPosition += 5;

  // Report Type & Date
  addText(`Report Type: ${reportData.type}`, margin, 11);
  addText(`Generated: ${new Date().toLocaleString()}`, margin, 11);
  yPosition += 10;

  // Scan Summary
  addText("SCAN SUMMARY", margin, 14, [0, 51, 102], true);
  yPosition += 5;
  if (reportData.scanInfo) {
    addText(`Targets Scanned: ${reportData.scanInfo.targets || "N/A"}`, margin + 10, 11);
    addText(`Total Assets: ${reportData.metrics?.totalAssets || 0}`, margin + 10, 11);
    addText(`APIs Detected: ${reportData.metrics?.apiAssets || 0}`, margin + 10, 11);
    addText(`High Risk Assets: ${reportData.metrics?.highRiskAssets || 0}`, margin + 10, 11);
    addText(`Enterprise Score: ${reportData.metrics?.enterprise_score || 0}`, margin + 10, 11);
  }
  yPosition += 5;

  // Executive Summary
  addText("EXECUTIVE SUMMARY", margin, 14, [0, 51, 102], true);
  yPosition += 5;
  addText(reportData.summary || "No summary available", margin + 10, 11);
  yPosition += 10;

  // Results Details
  if (reportData.results && reportData.results.length > 0) {
    addText("SCAN RESULTS", margin, 14, [0, 51, 102], true);
    yPosition += 5;

    reportData.results.slice(0, 10).forEach((result: any, index: number) => {
      if (yPosition > pageHeight - 40) {
        pdf.addPage();
        yPosition = 20;
      }

      addText(
        `${index + 1}. ${result.endpoint || result.target || "Unknown"}`,
        margin + 5,
        11,
        [0, 0, 0],
        true
      );
      addText(`   Status: ${result.status || "Unknown"}`, margin + 15, 10);
      addText(`   Protocol: ${result.protocol || "N/A"}`, margin + 15, 10);
      addText(`   Score: ${result.score || "N/A"}`, margin + 15, 10);
      addText(`   Grade: ${result.grade || "N/A"}`, margin + 15, 10);
      addText(`   PQC Ready: ${result.pqc_label || "Not Assessed"}`, margin + 15, 10);
      if (result.vulnerabilities && result.vulnerabilities.length > 0) {
        addText(`   Vulnerabilities: ${result.vulnerabilities.join(", ")}`, margin + 15, 10);
      }
      yPosition += 3;
    });
  }

  // Footer
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(10);
    pdf.setTextColor(128, 128, 128);
    pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pageHeight - 10);
    pdf.text("Cybertron Security Scanner", margin, pageHeight - 10);
  }

  // Save file
  const finalFilename = filename || `Report_${Date.now()}.pdf`;
  const filePath = path.join(reportsDir, finalFilename);
  pdf.save(filePath);

  return { filePath, filename: finalFilename };
}

export function getReportPath(filename: string): string {
  return path.join(reportsDir, filename);
}

export function listSavedReports(): string[] {
  if (!fs.existsSync(reportsDir)) return [];
  return fs.readdirSync(reportsDir).filter(f => f.endsWith(".pdf"));
}

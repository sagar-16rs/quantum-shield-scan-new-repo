import { saveScanLog, getScanLogs, getScanLogById, savePDFReport, getPDFReports } from "./database.js";
import { generatePDFReport } from "./pdfGenerator.js";

export async function handleScanLogsGet(req: any, res: any) {
  try {
    const logs = getScanLogs(100);
    res.status(200).json({
      status: "success",
      logs,
      count: logs.length,
    });
  } catch (error: any) {
    res.status(500).json({ status: "error", error: error.message });
  }
}

export async function handleScanLogDetail(req: any, res: any, id: string) {
  try {
    const log = getScanLogById(id);
    if (!log) {
      return res.status(404).json({ status: "error", error: "Scan log not found" });
    }
    res.status(200).json({
      status: "success",
      log,
    });
  } catch (error: any) {
    res.status(500).json({ status: "error", error: error.message });
  }
}

export async function handleGenerateReport(req: any, res: any) {
  try {
    const { scan_log_id, report_type = "Executive", recipients = "" } = req.body;

    if (!scan_log_id) {
      return res.status(400).json({ status: "error", error: "scan_log_id required" });
    }

    const scanLog = getScanLogById(scan_log_id);
    if (!scanLog) {
      return res.status(404).json({ status: "error", error: "Scan log not found" });
    }

    // Generate PDF
    const { filename, filePath } = generatePDFReport(
      {
        type: report_type,
        title: `${report_type} Report - ${scanLog.timestamp}`,
        scanInfo: {
          targets: scanLog.targets.join(", "),
        },
        results: scanLog.results,
        summary: `Scan completed on ${scanLog.timestamp}. Total assets scanned: ${scanLog.scan_count}. Enterprise security score: ${scanLog.enterprise_score}.`,
        metrics: {
          totalAssets: scanLog.results.length,
          enterprise_score: scanLog.enterprise_score,
          apiAssets: scanLog.results.filter((r: any) => r.is_api).length,
          highRiskAssets: scanLog.results.filter((r: any) => r.score < 50).length,
        },
      },
      `${report_type}_${scan_log_id}_${Date.now()}.pdf`
    );

    // Save to database
    const reportId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    savePDFReport({
      id: reportId,
      scan_log_id,
      report_type,
      filename,
      file_path: filePath,
      recipients,
    });

    res.status(200).json({
      status: "success",
      report_id: reportId,
      filename,
      message: `${report_type} report generated and saved successfully`,
    });
  } catch (error: any) {
    res.status(500).json({ status: "error", error: error.message });
  }
}

export async function handleGetReports(req: any, res: any) {
  try {
    const reportId = req.query.id;
    const reports = getPDFReports(reportId);
    res.status(200).json({
      status: "success",
      reports,
      count: reports.length,
    });
  } catch (error: any) {
    res.status(500).json({ status: "error", error: error.message });
  }
}

export async function handleSaveScanLog(req: any, res: any) {
  try {
    const scanData = req.body;

    if (!scanData.id || !scanData.results) {
      return res.status(400).json({ status: "error", error: "Invalid scan data" });
    }

    const logId = saveScanLog({
      id: scanData.id,
      timestamp: scanData.timestamp || new Date().toISOString(),
      targets: scanData.targets || [],
      deep_scan: scanData.deep_scan || false,
      strict_pqc: scanData.strict_pqc || false,
      results: scanData.results,
      enterprise_score: scanData.enterprise_score || 0,
      scan_count: scanData.scan_count || 0,
    });

    res.status(200).json({
      status: "success",
      log_id: logId,
      message: "Scan log saved successfully",
    });
  } catch (error: any) {
    res.status(500).json({ status: "error", error: error.message });
  }
}

import { bulkScan, enterpriseScore } from "./scanner.js";
import { saveScanLog } from "./database.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).send("OK");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const payload = req.body || {};
  const targets = Array.isArray(payload.targets)
    ? payload.targets
    : typeof payload.targets === "string"
    ? payload.targets.split(/\r?\n/).map((line: string) => line.trim()).filter(Boolean)
    : [];

  if (!targets.length) {
    return res.status(400).json({ error: "No scan targets provided" });
  }

  const deepScan = payload.deep_scan === true;
  const strictPqc = payload.strict_pqc === true;

  try {
    const results = await bulkScan(targets, deepScan, strictPqc);
    const enterpriseScoreValue = enterpriseScore(results);
    const timestamp = new Date().toISOString();
    const scanId = `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Save to database automatically
    try {
      saveScanLog({
        id: scanId,
        timestamp,
        targets,
        deep_scan: deepScan,
        strict_pqc: strictPqc,
        results,
        enterprise_score: enterpriseScoreValue,
        scan_count: results.length,
      });
    } catch (dbError: any) {
      console.error("Failed to save scan log:", dbError);
      // Continue anyway - don't block the response
    }

    return res.status(200).json({
      status: "success",
      scan_id: scanId,
      results,
      enterprise_score: enterpriseScoreValue,
      scan_count: results.length,
      deep_scan: deepScan,
      strict_pqc: strictPqc,
      timestamp,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error?.message || "Failed to execute scan",
    });
  }
}

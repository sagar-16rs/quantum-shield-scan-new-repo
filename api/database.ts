import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), "scan_logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const dbPath = path.join(logsDir, "scans.db");
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create tables
export function initializeDatabase() {
  // Scan logs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS scan_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      targets TEXT NOT NULL,
      deep_scan BOOLEAN,
      strict_pqc BOOLEAN,
      results TEXT NOT NULL,
      enterprise_score INTEGER,
      scan_count INTEGER,
      pdf_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // PDFs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS pdf_reports (
      id TEXT PRIMARY KEY,
      scan_log_id TEXT NOT NULL,
      report_type TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_path TEXT NOT NULL,
      recipients TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (scan_log_id) REFERENCES scan_logs(id)
    )
  `);
}

// Initialize on module load
initializeDatabase();

export function saveScanLog(scanData: {
  id: string;
  timestamp: string;
  targets: string[];
  deep_scan: boolean;
  strict_pqc: boolean;
  results: any[];
  enterprise_score: number;
  scan_count: number;
}) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO scan_logs 
    (id, timestamp, targets, deep_scan, strict_pqc, results, enterprise_score, scan_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    scanData.id,
    scanData.timestamp,
    JSON.stringify(scanData.targets),
    scanData.deep_scan ? 1 : 0,
    scanData.strict_pqc ? 1 : 0,
    JSON.stringify(scanData.results),
    scanData.enterprise_score,
    scanData.scan_count
  );

  return scanData.id;
}

export function getScanLogs(limit = 50) {
  const stmt = db.prepare(`
    SELECT id, timestamp, targets, deep_scan, strict_pqc, enterprise_score, scan_count, created_at
    FROM scan_logs
    ORDER BY created_at DESC
    LIMIT ?
  `);

  const logs = stmt.all(limit) as any[];
  return logs.map(log => ({
    ...log,
    targets: JSON.parse(log.targets),
    deep_scan: Boolean(log.deep_scan),
    strict_pqc: Boolean(log.strict_pqc),
  }));
}

export function getScanLogById(id: string) {
  const stmt = db.prepare(`
    SELECT * FROM scan_logs WHERE id = ?
  `);

  const log = stmt.get(id) as any;
  if (!log) return null;

  return {
    ...log,
    targets: JSON.parse(log.targets),
    results: JSON.parse(log.results),
    deep_scan: Boolean(log.deep_scan),
    strict_pqc: Boolean(log.strict_pqc),
  };
}

export function savePDFReport(reportData: {
  id: string;
  scan_log_id: string;
  report_type: string;
  filename: string;
  file_path: string;
  recipients?: string;
}) {
  const stmt = db.prepare(`
    INSERT INTO pdf_reports
    (id, scan_log_id, report_type, filename, file_path, recipients)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    reportData.id,
    reportData.scan_log_id,
    reportData.report_type,
    reportData.filename,
    reportData.file_path,
    reportData.recipients || null
  );

  return reportData.id;
}

export function getPDFReports(scanLogId?: string) {
  let stmt;
  if (scanLogId) {
    stmt = db.prepare(`
      SELECT * FROM pdf_reports
      WHERE scan_log_id = ?
      ORDER BY created_at DESC
    `);
    return stmt.all(scanLogId);
  } else {
    stmt = db.prepare(`
      SELECT * FROM pdf_reports
      ORDER BY created_at DESC
    `);
    return stmt.all();
  }
}

export default db;

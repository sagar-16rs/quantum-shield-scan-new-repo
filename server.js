import http from "http";

const scanModule = await import("./.api-dist/api/scan.js");
const logsModule = await import("./.api-dist/api/logs.js");

const scanHandler = scanModule.default;
const { handleScanLogsGet, handleScanLogDetail, handleGenerateReport, handleGetReports, handleSaveScanLog } = logsModule;

const PORT = process.env.PORT ? Number(process.env.PORT) : 8081;

function createResponseWrapper(res) {
  return {
    setHeader: (name, value) => res.setHeader(name, value),
    status(code) {
      res.statusCode = code;
      return this;
    },
    send(payload) {
      if (!res.headersSent) {
        if (typeof payload === "object") {
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(payload));
        } else {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(payload);
        }
      }
    },
    json(payload) {
      if (!res.headersSent) {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify(payload));
      }
    },
  };
}

const server = http.createServer(async (req, res) => {
  const url = req.url || "";
  
  // Handle CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  
  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }
  
  if (!url.startsWith("/api/")) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const rawChunks = [];
  for await (const chunk of req) {
    rawChunks.push(chunk);
  }
  const rawBody = Buffer.concat(rawChunks).toString("utf-8");
  const contentType = String(req.headers["content-type"] || "");

  if (rawBody) {
    if (contentType.includes("application/json")) {
      try {
        req.body = JSON.parse(rawBody);
      } catch (error) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }
    } else {
      req.body = rawBody;
    }
  }

  const responseWrapper = createResponseWrapper(res);

  try {
    // Route requests to appropriate handlers
    if (url === "/api/scan" || url.startsWith("/api/scan?")) {
      await scanHandler(req, responseWrapper);
    } else if (url === "/api/scan-logs" || url.startsWith("/api/scan-logs?")) {
      await handleScanLogsGet(req, responseWrapper);
    } else if (url.match(/^\/api\/scan-logs\/[^/?]+$/)) {
      const id = url.split("/")[3];
      await handleScanLogDetail(req, responseWrapper, id);
    } else if (url === "/api/generate-report" || url.startsWith("/api/generate-report?")) {
      await handleGenerateReport(req, responseWrapper);
    } else if (url === "/api/reports" || url.startsWith("/api/reports?")) {
      await handleGetReports(req, responseWrapper);
    } else if (url === "/api/save-scan-log" || url.startsWith("/api/save-scan-log?")) {
      await handleSaveScanLog(req, responseWrapper);
    } else {
      res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Endpoint not found" }));
    }
  } catch (error) {
    console.error("Handler error:", error);
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ status: "error", message: error?.message || "Server error" }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Backend server listening on http://127.0.0.1:${PORT}`);
});

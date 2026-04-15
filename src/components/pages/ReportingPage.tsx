import { useState, useEffect } from "react";
import { useScanContext } from "@/context/scanContext";
import { useScanStorage } from "@/hooks/useScanStorage";
import { FileText, Calendar, Download, Mail, FolderOpen, Link2, Clock, CheckSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ReportTab = "executive" | "scheduled" | "ondemand" | "history";

const ReportingPage = () => {
  const { results, scanId } = useScanContext();
  const { generateAndSavePDF, isSaving } = useScanStorage();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<ReportTab>("executive");
  const [scheduleEnabled, setScheduleEnabled] = useState(true);
  const [reportType, setReportType] = useState("Executive Summary Report");
  const [frequency, setFrequency] = useState("Weekly");
  const [selectedSections, setSelectedSections] = useState({
    discovery: true, inventory: true, cbom: true, pqcPosture: true, cyberRating: true,
  });
  const [executiveRecipients, setExecutiveRecipients] = useState("executives@org.com");
  const [scheduledRecipients, setScheduledRecipients] = useState("executives@org.com");
  const [deliveryEmail, setDeliveryEmail] = useState(true);
  const [deliverySave, setDeliverySave] = useState(true);
  const [deliveryDownload, setDeliveryDownload] = useState(false);
  const [onDemandEmail, setOnDemandEmail] = useState(false);
  const [onDemandSave, setOnDemandSave] = useState(true);
  const [onDemandDownload, setOnDemandDownload] = useState(false);
  const [onDemandSlack, setOnDemandSlack] = useState(false);
  const [reportFormat, setReportFormat] = useState("PDF");
  const [includeCharts, setIncludeCharts] = useState(true);
  const [passwordProtect, setPasswordProtect] = useState(false);

  const totalAssets = results.length;
  const apiAssets = results.filter((result) => result.is_api).length;
  const highRiskAssets = results.filter((result) => result.score < 50).length;
  const reportSummary = totalAssets
    ? `Live scan includes ${totalAssets} assets, ${apiAssets} APIs and ${highRiskAssets} high-risk findings.`
    : "Run a scan to generate live reporting content.";

  const handleGenerateExecutiveReport = async () => {
    if (!totalAssets) {
      toast({ title: "No scan data", description: "Run a scan first to generate a report", variant: "destructive" });
      return;
    }
    if (!scanId) {
      toast({ title: "Error", description: "No saved scan available. Run a scan first.", variant: "destructive" });
      return;
    }

    await generateAndSavePDF(scanId, "Executive Summary Report", executiveRecipients);
  };

  const handleScheduleReport = async () => {
    if (!totalAssets) {
      toast({ title: "No scan data", description: "Run a scan first to schedule a report", variant: "destructive" });
      return;
    }
    if (!scanId) {
      toast({ title: "Error", description: "No saved scan available. Run a scan first.", variant: "destructive" });
      return;
    }

    await generateAndSavePDF(scanId, reportType, scheduledRecipients);
  };

  const handleGenerateOnDemandReport = async () => {
    if (!totalAssets) {
      toast({ title: "No scan data", description: "Run a scan first to generate a report", variant: "destructive" });
      return;
    }
    if (!lastScanId) {
      toast({ title: "Error", description: "No scan ID available", variant: "destructive" });
      return;
    }

    await generateAndSavePDF(lastScanId, reportType, onDemandEmail ? "ondemand@org.com" : undefined);
  };

  const tabs: { id: ReportTab; label: string }[] = [
    { id: "executive", label: "Executive Reporting" },
    { id: "scheduled", label: "Scheduled Reporting" },
    { id: "ondemand", label: "On-Demand Reporting" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Reporting</h2>
        <p className="text-sm text-muted-foreground">Generate, schedule, and deliver security reports</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${
              activeTab === tab.id ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "executive" && (
        <div className="cyber-panel border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Executive Reports</h3>
              <p className="text-sm text-muted-foreground">High-level security posture summaries for leadership</p>
              <p className="text-xs text-muted-foreground mt-2">{reportSummary}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Recipients</label>
              <input
                type="email"
                value={executiveRecipients}
                onChange={(e) => setExecutiveRecipients(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <button 
              onClick={handleGenerateExecutiveReport} 
              disabled={isSaving}
              className="px-6 py-2.5 rounded-md bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? "Generating..." : "Generate & Save Executive Report to PDF"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "scheduled" && (
        <div className="cyber-panel border border-border p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground">Schedule Reporting</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs text-muted-foreground">Enable Schedule</span>
              <input type="checkbox" checked={scheduleEnabled} onChange={(e) => setScheduleEnabled(e.target.checked)}
                className="w-4 h-4 accent-primary" />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Report Type</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground">
                <option>Executive Summary Report</option>
                <option>Technical Deep Dive</option>
                <option>Compliance Report</option>
                <option>PQC Migration Status</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Frequency</label>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground">
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
                <option>Quarterly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Select Assets</label>
            <select className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground">
              <option>All Assets</option>
              <option>Critical Assets Only</option>
              <option>Public-Facing Only</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-2">Include Sections</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {Object.entries(selectedSections).map(([key, checked]) => (
                <label key={key} className="flex items-center gap-2 p-2 rounded-md bg-secondary/30 cursor-pointer">
                  <input type="checkbox" checked={checked}
                    onChange={() => setSelectedSections(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                    className="w-3.5 h-3.5 accent-primary" />
                  <span className="text-xs text-foreground capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                <Calendar className="w-3 h-3 inline mr-1" /> Date
              </label>
              <input type="date" defaultValue="2026-04-25"
                className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                <Clock className="w-3 h-3 inline mr-1" /> Time
              </label>
              <select className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground">
                <option>09:00 AM (IST)</option>
                <option>12:00 PM (IST)</option>
                <option>06:00 PM (IST)</option>
              </select>
              <p className="text-[9px] text-muted-foreground mt-1">Time Zone: Asia/Kolkata</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-2">Delivery Options</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={deliveryEmail} onChange={(e) => setDeliveryEmail(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-foreground">Email</span>
                <input type="email" value={scheduledRecipients} onChange={(e) => setScheduledRecipients(e.target.value)}
                  className="ml-2 px-2 py-1 rounded bg-secondary border border-border text-xs text-foreground flex-1 max-w-xs" />
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={deliverySave} onChange={(e) => setDeliverySave(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <FolderOpen className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-foreground">Save to Location</span>
                <span className="text-xs font-mono text-muted-foreground ml-2">/Reports/Quarterly/</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={deliveryDownload} onChange={(e) => setDeliveryDownload(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <Link2 className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-foreground">Download Link</span>
              </label>
            </div>
          </div>

          <button 
            onClick={handleScheduleReport} 
            disabled={isSaving}
            className="px-6 py-2.5 rounded-md bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? "Scheduling..." : "Schedule & Save Report to PDF"}
          </button>
        </div>
      )}

      {activeTab === "ondemand" && (
        <div className="cyber-panel border border-border p-6 space-y-5">
          <h3 className="text-lg font-bold text-foreground">On-Demand Reporting</h3>
          <p className="text-sm text-muted-foreground">Request reports as needed</p>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground">
              <option>Executive Reporting</option>
              <option>Assets Discovery</option>
              <option>Assets Inventory</option>
              <option>CBOM</option>
              <option>Posture of PQC</option>
              <option>Cyber Rating (Tiers 1-4)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-2">Delivery Options</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={onDemandEmail} onChange={(e) => setOnDemandEmail(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Send via Email</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={onDemandSave} onChange={(e) => setOnDemandSave(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Save to Location</span>
                <span className="text-xs font-mono text-muted-foreground ml-2">/Reports/OnDemand/</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={onDemandDownload} onChange={(e) => setOnDemandDownload(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Download Link</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={onDemandSlack} onChange={(e) => setOnDemandSlack(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Slack Notification</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase block mb-2">Advanced Settings</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-muted-foreground block mb-1">File Format</label>
                <select value={reportFormat} onChange={(e) => setReportFormat(e.target.value)} className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-xs text-foreground">
                  <option>PDF</option>
                  <option>DOCX</option>
                  <option>HTML</option>
                </select>
              </div>
              <label className="flex items-center gap-2 mt-5">
                <input type="checkbox" checked={includeCharts} onChange={(e) => setIncludeCharts(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Include Charts</span>
              </label>
              <label className="flex items-center gap-2 mt-5">
                <input type="checkbox" checked={passwordProtect} onChange={(e) => setPasswordProtect(e.target.checked)} className="w-3.5 h-3.5 accent-primary" />
                <span className="text-xs text-foreground">Password Protect</span>
              </label>
            </div>
          </div>

          <button 
            onClick={handleGenerateOnDemandReport} 
            disabled={isSaving}
            className="px-6 py-2.5 rounded-md bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? "Generating..." : "Generate & Save PDF Report"}
          </button>
        </div>
      )}
    </div>
  );
};

export default ReportingPage;

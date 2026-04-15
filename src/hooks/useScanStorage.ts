import { useState } from "react";
import { useToast } from "./use-toast";

export const useScanStorage = () => {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const saveScanLog = async (scanData: any) => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/save-scan-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scanData),
      });

      if (!response.ok) throw new Error("Failed to save scan log");
      const result = await response.json();
      
      toast({
        title: "✓ Scan saved",
        description: "Scan data saved to local database",
        variant: "default",
      });
      
      return result.log_id;
    } catch (error: any) {
      toast({
        title: "Error saving scan",
        description: error.message,
        variant: "destructive",
      });
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const generateAndSavePDF = async (scanLogId: string, reportType: string, recipients?: string) => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scan_log_id: scanLogId,
          report_type: reportType,
          recipients: recipients || "",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to generate report");
      }
      const result = await response.json();
      
      toast({
        title: "✓ Report generated",
        description: `${reportType} PDF saved successfully`,
        variant: "default",
      });
      
      return result.filename;
    } catch (error: any) {
      toast({
        title: "Error generating report",
        description: error.message,
        variant: "destructive",
      });
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const getScanLogs = async () => {
    try {
      const response = await fetch("/api/scan-logs");
      if (!response.ok) throw new Error("Failed to fetch scan logs");
      const result = await response.json();
      return result.logs || [];
    } catch (error: any) {
      console.error("Error fetching logs:", error);
      return [];
    }
  };

  const getScanLogById = async (logId: string) => {
    try {
      const response = await fetch(`/api/scan-logs/${logId}`);
      if (!response.ok) throw new Error("Failed to fetch scan log");
      const result = await response.json();
      return result.log;
    } catch (error: any) {
      console.error("Error fetching log:", error);
      return null;
    }
  };

  return {
    saveScanLog,
    generateAndSavePDF,
    getScanLogs,
    getScanLogById,
    isSaving,
  };
};

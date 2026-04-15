import { useState, useMemo } from "react";
import { useScanContext } from "@/context/scanContext";
import { getUniqueDomains, getSslSummary, getIpRecords, getSoftwareInventory } from "@/lib/scanUtils";

type DiscoveryTab = "domains" | "ssl" | "ip" | "software";
type FilterStatus = "All" | "New" | "False Positive" | "Confirmed";

const AssetDiscoveryPage = () => {
  const { results } = useScanContext();
  const [activeTab, setActiveTab] = useState<DiscoveryTab>("domains");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("All");

  const domains = useMemo(
    () => getUniqueDomains(results).map((item) => ({ ...item, status: item.status === "Confirmed" ? "Confirmed" : "New" })),
    [results]
  );

  const sslCerts = useMemo(
    () => getSslSummary(results).map((item) => ({ ...item, status: item.status === "Confirmed" ? "Confirmed" : "New" })),
    [results]
  );

  const ipRecords = useMemo(
    () => getIpRecords(results).map((item) => ({ ...item, status: item.status === "Confirmed" ? "Confirmed" : "New" })),
    [results]
  );

  const softwareInventory = useMemo(
    () => getSoftwareInventory(results).map((item) => ({ ...item, status: item.status === "Confirmed" ? "Confirmed" : "New" })),
    [results]
  );

  const tabs: { id: DiscoveryTab; label: string; count: number }[] = [
    { id: "domains", label: "Domains", count: domains.length },
    { id: "ssl", label: "SSL", count: sslCerts.length },
    { id: "ip", label: "IP Address/Subnets", count: ipRecords.length },
    { id: "software", label: "Software", count: softwareInventory.length },
  ];

  const getFilteredData = () => {
    const filterByStatus = <T extends { status: string }>(data: T[]) =>
      statusFilter === "All" ? data : data.filter((d) => d.status === statusFilter);

    switch (activeTab) {
      case "domains":
        return filterByStatus(domains);
      case "ssl":
        return filterByStatus(sslCerts);
      case "ip":
        return filterByStatus(ipRecords);
      case "software":
        return filterByStatus(softwareInventory);
      default:
        return [];
    }
  };

  const getStatusCounts = () => {
    const data = activeTab === "domains" ? domains : activeTab === "ssl" ? sslCerts : activeTab === "ip" ? ipRecords : softwareInventory;
    return {
      New: data.filter((d) => d.status === "New").length,
      "False Positive": data.filter((d) => d.status === "False Positive").length,
      Confirmed: data.filter((d) => d.status === "Confirmed").length,
      All: data.length,
    };
  };

  const counts = getStatusCounts();
  const filtered = getFilteredData();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Asset Discovery</h2>
        <p className="text-sm text-muted-foreground">Discovered domains, certificates, IPs, and software</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setStatusFilter("All"); }}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${
              activeTab === tab.id
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Status Filters */}
      <div className="flex gap-2">
        {(["New", "False Positive", "Confirmed", "All"] as FilterStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              statusFilter === status
                ? "bg-primary/20 text-primary border border-primary/30"
                : "bg-secondary/50 text-muted-foreground border border-transparent hover:text-foreground"
            }`}
          >
            {status} ({counts[status]})
          </button>
        ))}
      </div>

      {/* Data Table */}
      <div className="cyber-panel border border-border overflow-x-auto">
        {activeTab === "domains" && (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Discovered At", "Domain", "Status", "Source", "Company"].map(h => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={i} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).discoveredAt ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-cyber-strong">{(d as any).hostname ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).status ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-foreground">{(d as any).source ?? "Scan"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).company ?? "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "ssl" && (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Status", "Endpoint", "Valid From", "Issuer", "Fingerprint", "Certificate Status"].map(h => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={i} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).status === "Confirmed" ? "Verified" : "Review"}</td>
                  <td className="px-3 py-2.5 font-mono text-[9px] text-foreground truncate max-w-[200px]">{(d as any).endpoint ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).validFrom ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-foreground">{(d as any).issuer ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).fingerprint ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-cyber-strong">{(d as any).status ?? "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "ip" && (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Endpoint", "IP Address", "Ports", "Subnet", "ASN", "Netname", "Location", "Company"].map(h => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={i} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).endpoint ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-foreground">{(d as any).ip ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-accent">{(d as any).ports ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{(d as any).subnet ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{(d as any).asn ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-foreground">{(d as any).netname ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).location ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).company ?? "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "software" && (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Endpoint", "Product", "Version", "Type", "Port", "Host", "Company"].map(h => (
                  <th key={h} className="px-3 py-3 text-[10px] font-semibold text-muted-foreground uppercase text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={i} className="border-b border-border/30 hover:bg-secondary/20">
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).endpoint ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-cyber-strong">{(d as any).product ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-foreground">{(d as any).version ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-foreground">{(d as any).type ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-accent">{(d as any).port ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{(d as any).host ?? "Unknown"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{(d as any).company ?? "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AssetDiscoveryPage;

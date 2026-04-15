import { mockAssets, getTierColor } from "@/data/mockScanData";
import { ChevronDown, Shield, AlertTriangle, Info, Lock, Unlock, Globe, Key, FileCode } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DeepAnalysis = () => {
  const [expanded, setExpanded] = useState<string | null>(mockAssets[0]?.id || null);

  return (
    <div className="space-y-3">
      {mockAssets.map((asset) => (
        <div key={asset.id} className="cyber-panel border border-border overflow-hidden">
          <button
            onClick={() => setExpanded(expanded === asset.id ? null : asset.id)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${getTierColor(asset.tier)}`}>
                {asset.tier}
              </span>
              <span className="font-mono text-sm text-foreground">{asset.endpoint}</span>
              <span className="text-[10px] text-muted-foreground font-mono">{asset.ip}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`font-mono font-bold text-sm ${
                asset.qviScore >= 800 ? "text-primary" : asset.qviScore >= 500 ? "text-accent" : "text-destructive"
              }`}>
                QVI: {asset.qviScore}
              </span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${
                expanded === asset.id ? "rotate-180" : ""
              }`} />
            </div>
          </button>

          <AnimatePresence>
            {expanded === asset.id && (
              <motion.div
                initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 pt-0 border-t border-border">
                  {/* Cryptographic Posture */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <Key className="w-3 h-3" /> Cryptographic Posture
                    </h4>
                    <InfoRow label="Protocol" value={asset.tlsVersion} />
                    <InfoRow label="Cipher" value={asset.cipher} />
                    <InfoRow label="Key Size" value={`${asset.keySize}-bit`} />
                    <InfoRow label="Key Algorithm" value={asset.keyAlgorithm} />
                    <InfoRow label="Forward Secrecy" value={asset.forwardSecrecyGrade} highlight={asset.forwardSecrecy} />
                    <InfoRow label="HSTS" value={asset.hsts ? "Enabled" : "Disabled"} highlight={asset.hsts} />
                    <InfoRow label="ALPN" value={asset.alpn.join(", ") || "None"} />
                  </div>

                  {/* Certificate & Network */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Certificate & Network
                    </h4>
                    <InfoRow label="Subject" value={asset.certSubject} />
                    <InfoRow label="Issuer" value={asset.certIssuer} />
                    <InfoRow label="Expiry" value={asset.certExpiry} />
                    <InfoRow label="Cert Key" value={`${asset.certKeySize}-bit`} />
                    <InfoRow label="SAN" value={asset.certSAN.join(", ") || "None"} />
                    <InfoRow label="Open Ports" value={asset.openPorts.join(", ")} />
                    <InfoRow label="VPN" value={asset.vpnDetected ? `Detected (:${asset.vpnPort})` : "None"} />
                    {asset.apiEndpoints.length > 0 && (
                      <InfoRow label="APIs" value={asset.apiEndpoints.join(", ")} />
                    )}
                  </div>

                  {/* PQC & Recommendations */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <Shield className="w-3 h-3" /> PQC & Recommendations
                    </h4>
                    <div className={`p-3 rounded-md border text-xs ${
                      asset.pqcReadiness === "Fully Quantum Safe"
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : asset.pqcReadiness === "PQC Ready"
                        ? "bg-cyber-strong/10 border-cyber-strong/30 text-cyber-strong"
                        : "bg-destructive/10 border-destructive/30 text-destructive"
                    }`}>
                      <p className="font-bold">{asset.pqcReadiness}</p>
                      {asset.pqcAlgorithms.length > 0 && (
                        <p className="font-mono mt-1 text-[10px]">{asset.pqcAlgorithms.join(", ")}</p>
                      )}
                    </div>

                    {asset.vulnerabilities.length > 0 && (
                      <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-xs text-destructive space-y-1">
                        <p className="font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Vulnerabilities ({asset.vulnerabilities.length})
                        </p>
                        {asset.vulnerabilities.map((v, i) => (
                          <p key={i} className="font-mono text-[10px] text-destructive/80">• {v}</p>
                        ))}
                      </div>
                    )}

                    <div className="p-3 rounded-md bg-cyber-strong/10 border border-cyber-strong/30 text-xs">
                      <p className="font-bold text-cyber-strong flex items-center gap-1">
                        <Info className="w-3 h-3" /> AI Recommendation
                      </p>
                      <p className="text-cyber-strong/80 mt-1">{asset.recommendation}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
};

const InfoRow = ({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex justify-between items-center">
    <span className="text-[10px] text-muted-foreground uppercase">{label}</span>
    <span className={`text-xs font-mono ${
      highlight === true ? "text-primary" : highlight === false ? "text-destructive" : "text-foreground"
    }`}>{value}</span>
  </div>
);

export default DeepAnalysis;

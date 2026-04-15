import { useState } from "react";
import { Shield, Radar, ToggleLeft, ToggleRight, Home, Server, Search, FileCode, ShieldCheck, Star, BarChart3, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export type PageId = "home" | "inventory" | "discovery" | "cbom" | "posture" | "rating" | "reporting";

interface ScanSidebarProps {
  onScan: (targets: string, options: { deepScan: boolean; strictPqc: boolean }) => void;
  isScanning: boolean;
  activePage: PageId;
  onPageChange: (page: PageId) => void;
}

const navItems: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Home", icon: <Home className="w-4 h-4" /> },
  { id: "inventory", label: "Asset Inventory", icon: <Server className="w-4 h-4" /> },
  { id: "discovery", label: "Asset Discovery", icon: <Search className="w-4 h-4" /> },
  { id: "cbom", label: "CBOM", icon: <FileCode className="w-4 h-4" /> },
  { id: "posture", label: "Posture of PQC", icon: <ShieldCheck className="w-4 h-4" /> },
  { id: "rating", label: "Cyber Rating", icon: <Star className="w-4 h-4" /> },
  { id: "reporting", label: "Reporting", icon: <BarChart3 className="w-4 h-4" /> },
];

const ScanSidebar = ({ onScan, isScanning, activePage, onPageChange }: ScanSidebarProps) => {
  const [targets, setTargets] = useState("");
  const [deepScan, setDeepScan] = useState(true);
  const [strictPqc, setStrictPqc] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`${collapsed ? "w-16" : "w-72"} min-h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 relative`}>
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>

      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center cyber-glow flex-shrink-0">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-base font-bold text-sidebar-foreground tracking-tight">PQC-Ready</h1>
              <p className="text-[10px] text-muted-foreground font-mono">Quantum Shield Suite</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-2 py-3 space-y-0.5">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs transition-all ${
              activePage === item.id
                ? "bg-primary/15 text-primary font-semibold"
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            }`}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Scan Section - only when not collapsed */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 pb-4 flex-1 flex flex-col gap-4 mt-2"
          >
            <div className="border-t border-sidebar-border pt-4">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                Quick Scan
              </label>
              <textarea
                value={targets}
                onChange={(e) => setTargets(e.target.value)}
                placeholder={"google.com\n192.168.1.0/24"}
                className="w-full h-20 bg-secondary border border-border rounded-md p-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>

            <motion.div whileTap={{ scale: 0.97 }}>
              <Button
                onClick={() => onScan(targets, { deepScan, strictPqc })}
                disabled={isScanning}
                size="sm"
                className="w-full bg-primary text-primary-foreground font-bold text-xs tracking-wide hover:bg-primary/90 pulse-glow"
              >
                {isScanning ? (
                  <span className="flex items-center gap-2">
                    <Radar className="w-3.5 h-3.5 animate-spin" /> Scanning...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Radar className="w-3.5 h-3.5" /> Execute Scan
                  </span>
                )}
              </Button>
            </motion.div>

            {/* Toggles */}
            <div className="space-y-2">
              <ToggleRow label="Deep Scan" enabled={deepScan} onToggle={() => setDeepScan(!deepScan)} />
              <ToggleRow label="Strict NIST PQC" enabled={strictPqc} onToggle={() => setStrictPqc(!strictPqc)} />
            </div>

            {/* Scan Modules */}
            <div className="mt-auto pt-3 border-t border-sidebar-border">
              <p className="text-[9px] text-muted-foreground/60 uppercase tracking-widest mb-2">Modules</p>
              <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-muted-foreground">
                {["TLS", "Ciphers", "PQC", "HSTS", "Certs", "Ports", "VPN", "ALPN", "APIs", "Vulns", "PFS", "CBOM"].map((m) => (
                  <div key={m} className="px-1.5 py-0.5 rounded bg-secondary/50 text-center">{m}</div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User section */}
      {!collapsed && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">H</div>
            <div>
              <p className="text-[10px] font-medium text-sidebar-foreground">hackathon_user</p>
              <p className="text-[9px] text-muted-foreground">Admin</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

const ToggleRow = ({ label, enabled, onToggle }: { label: string; enabled: boolean; onToggle: () => void }) => (
  <button onClick={onToggle} className="flex items-center justify-between w-full group">
    <span className="text-[10px] text-secondary-foreground">{label}</span>
    {enabled ? <ToggleRight className="w-4 h-4 text-primary" /> : <ToggleLeft className="w-4 h-4 text-muted-foreground" />}
  </button>
);

export default ScanSidebar;

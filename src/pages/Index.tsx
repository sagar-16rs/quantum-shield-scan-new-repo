import { useScanContext } from "@/context/scanContext";
import { useState } from "react";
import ScanSidebar, { type PageId } from "@/components/ScanSidebar";
import HomePage from "@/components/pages/HomePage";
import AssetInventoryPage from "@/components/pages/AssetInventoryPage";
import AssetDiscoveryPage from "@/components/pages/AssetDiscoveryPage";
import CBOMPage from "@/components/pages/CBOMPage";
import PQCPosturePage from "@/components/pages/PQCPosturePage";
import CyberRatingPage from "@/components/pages/CyberRatingPage";
import ReportingPage from "@/components/pages/ReportingPage";
import { motion, AnimatePresence } from "framer-motion";

const Index = () => {
  const { loading, error, runScan } = useScanContext();
  const [activePage, setActivePage] = useState<PageId>("home");

  const handleScan = async (targets: string, options: { deepScan: boolean; strictPqc: boolean }) => {
    const list = targets
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (!list.length) {
      return;
    }

    await runScan(list, options);
  };

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return <HomePage onNavigate={setActivePage} />;
      case "inventory":
        return <AssetInventoryPage />;
      case "discovery":
        return <AssetDiscoveryPage />;
      case "cbom":
        return <CBOMPage />;
      case "posture":
        return <PQCPosturePage />;
      case "rating":
        return <CyberRatingPage />;
      case "reporting":
        return <ReportingPage />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-background cyber-grid-bg">
      <ScanSidebar onScan={handleScan} isScanning={loading} activePage={activePage} onPageChange={setActivePage} />
      <main className="flex-1 p-6 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;

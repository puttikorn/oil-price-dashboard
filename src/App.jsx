import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import { WTIKPICard, FuelKPICard } from './components/KPICard.jsx';
import PriceComparisonTable from './components/PriceComparisonTable.jsx';
import PriceTrendChart from './components/PriceTrendChart.jsx';
import EPPOSummaryFeed from './components/EPPOSummaryFeed.jsx';
import AlertConfigModal from './components/AlertConfigModal.jsx';
import AlertHistoryDrawer from './components/AlertHistoryDrawer.jsx';
import FuelCalculator from './components/FuelCalculator.jsx';

import {
  INITIAL_WTI_DATA,
  INITIAL_BRENT_DATA,
  INITIAL_THAI_PRICES,
  BRAND_COMPARISON,
  HISTORICAL_7DAY_DATA,
  INITIAL_EPPO_ANNOUNCEMENTS,
  OIL_FUND_STATUS
} from './data/mockOilData.js';

import {
  getAlertSettings,
  saveAlertSettings,
  fetchServerSettings,
  getAlertLogs,
  saveAlertLogs,
  fetchServerLogs,
  fetchLiveWTIPrice,
  sendAlertNotification,
  fetchThaiRetailPrices
} from './services/oilService.js';

import { CheckCircle2, LayoutDashboard, Bell, Calculator, Zap, RefreshCw, Globe, Fuel, TrendingUp } from 'lucide-react';

export default function App() {
  // Main Data States
  const [wtiData, setWtiData] = useState(INITIAL_WTI_DATA);
  const [brentData, setBrentData] = useState(INITIAL_BRENT_DATA);
  const [thaiPrices, setThaiPrices] = useState(() => {
    // Fetch Thai retail prices live from Kapook Gas Price on mount
    fetchThaiRetailPrices().then(scraped => {
      console.log('[App] Initial Thai Retail Prices:', scraped);
      return scraped;
    });
    return INITIAL_THAI_PRICES;
  });
  const [historicalData, setHistoricalData] = useState(HISTORICAL_7DAY_DATA);
  const [announcements, setAnnouncements] = useState(INITIAL_EPPO_ANNOUNCEMENTS);
  const [oilFundStatus] = useState(OIL_FUND_STATUS);

  // Settings & Logs States
  const [settings, setSettings] = useState(() => getAlertSettings());
  const [logs, setLogs] = useState(() => getAlertLogs());

  // UI Control & Navigation States
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'global' | 'retail' | 'trend'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [autoRefreshSec, setAutoRefreshSec] = useState(1800); // 30-minute default
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Section Element Refs for Navigation Focus
  const overviewRef = useRef(null);
  const globalRef = useRef(null);
  const retailRef = useRef(null);
  const trendRef = useRef(null);

  // Modal States
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);
  const [selectedFuelDetail, setSelectedFuelDetail] = useState(null);

  const retailRefreshTimerRef = useRef(null);

  // Fetch Live Server-side Config & Logs on Mount for new browser sessions
  useEffect(() => {
    fetchServerSettings().then(serverConfig => {
      if (serverConfig) {
        setSettings(serverConfig);
      }
    });

    fetchServerLogs().then(serverLogs => {
      if (serverLogs && serverLogs.length > 0) {
        setLogs(serverLogs);
      }
    });
  }, []);

  // Handle Tab Switch & Smooth Scroll to Section
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    
    // Smooth scroll to selected section
    setTimeout(() => {
      let targetRef = null;
      if (tabId === 'global') targetRef = globalRef.current;
      else if (tabId === 'retail') targetRef = retailRef.current;
      else if (tabId === 'trend') targetRef = trendRef.current;
      else targetRef = overviewRef.current;

      if (targetRef) {
        targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  // Handle Routine Feed Refresh (Updates UI Market Data, including Thai retail prices from Kapook)
  const handleRefreshData = async () => {
    setIsRefreshing(true);
    
    // Update WTI price with live simulation
    setWtiData(prevWti => fetchLiveWTIPrice(prevWti));

    // Fetch live Thai retail fuel prices from Kapook Gas Price website (always fetch to ensure fresh data)
    try {
      const scrapedThaiPrices = await fetchThaiRetailPrices();
      setThaiPrices(scrapedThaiPrices);
      console.log('[App] Thai retail prices refreshed from Kapook');
    } catch (err) {
      console.error('[handleRefreshData] Failed to fetch Thai prices:', err.message);
    }

    // Start auto-refresh timer for Thai prices if not already running
    if (!retailRefreshTimerRef.current) {
      retailRefreshTimerRef.current = setInterval(() => {
        handleRefreshData();
      }, 60 * 60 * 1000); // Refresh every 1 hour (3,600,000 ms)
    }

    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  // Cleanup refresh timer on unmount or when user stops auto-refresh
  useEffect(() => {
    return () => {
      if (retailRefreshTimerRef.current) {
        clearInterval(retailRefreshTimerRef.current);
      }
    };
  }, []);

  // Auto-refresh Timer Lifecycle for WTI market feed
  useEffect(() => {
    if (autoRefreshSec > 0) {
      retailRefreshTimerRef.current = setInterval(() => {
        handleRefreshData();
      }, autoRefreshSec * 1000);
    }
    return () => {
      if (retailRefreshTimerRef.current) clearInterval(retailRefreshTimerRef.current);
    };
  }, [autoRefreshSec]);

  // Handle saving new alert settings
  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    saveAlertSettings(newSettings);
    showToast("บันทึกการตั้งค่าการแจ้งเตือนสำเร็จ (Synced Live to Server)");
  };

  // Handle manual test alert payload (Triggered explicitly on demand)
  const handleTestAlert = async (testSettings) => {
    const testFuel = thaiPrices[0]; // Gasohol 95
    const newAlertLogs = await sendAlertNotification(testFuel.name, +0.50, testFuel.price, testSettings, { force: true });
    if (newAlertLogs.length > 0) {
      setLogs(prev => {
        const updated = [...newAlertLogs, ...prev];
        saveAlertLogs(updated);
        return updated;
      });
      showToast("⚡ ส่งข้อความทดสอบ LINE/Email เรียบร้อยแล้ว");
    }
  };

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleClearLogs = () => {
    setLogs([]);
    saveAlertLogs([]);
    showToast("ล้างประวัติการแจ้งเตือนแล้ว");
  };

  return (
    <div className="app-layout pb-16 md:pb-0">
      
      {/* 1. Left Sidebar Navigation (Desktop & Mobile Drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenAlertModal={() => setIsAlertModalOpen(true)}
        onOpenLogsModal={() => setIsLogsModalOpen(true)}
        onOpenCalcModal={() => setIsCalcModalOpen(true)}
        alertCount={logs.length}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* 2. Main Content Area */}
      <div className="main-content">
        
        {/* Top Header */}
        <Header
          lastUpdated={wtiData.lastUpdated}
          isRefreshing={isRefreshing}
          onRefresh={handleRefreshData}
          autoRefreshSec={autoRefreshSec}
          setAutoRefreshSec={setAutoRefreshSec}
          onOpenAlertModal={() => setIsAlertModalOpen(true)}
          onOpenLogsModal={() => setIsLogsModalOpen(true)}
          onOpenCalcModal={() => setIsCalcModalOpen(true)}
          alertCount={logs.length}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />

        {/* Dashboard Body */}
        <main className="p-3 sm:p-4 md:p-6 space-y-5 md:space-y-6 max-w-7xl w-full mx-auto">
          
          {/* Section 1: Top Summary KPI Cards (At a Glance Metrics) */}
          <section ref={overviewRef} className="scroll-mt-20">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                MARKET AT A GLANCE (ภาพรวมราคาเรียลไทม์)
                {activeTab !== 'overview' && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-600 font-mono font-bold border border-blue-200">
                    VIEW: {activeTab.toUpperCase()}
                  </span>
                )}
              </h2>
              <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                Source: Kapook BCP & Investing.com
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              
              {/* Card 1: WTI-PERP Index */}
              <div ref={globalRef} className={`transition-all rounded-xl ${activeTab === 'global' ? 'ring-2 ring-blue-500 shadow-lg scale-[1.01]' : ''}`}>
                <WTIKPICard wtiData={wtiData} brentData={brentData} />
              </div>

              {/* Card 2, 3, 4: Top Retail Fuels (Gasohol 95, E20, Diesel B7) */}
              {thaiPrices.filter(f => f.popular).map(fuel => (
                <div
                  key={fuel.id}
                  className={`transition-all rounded-xl ${activeTab === 'retail' ? 'ring-2 ring-blue-500 shadow-lg scale-[1.01]' : ''}`}
                >
                  <FuelKPICard
                    fuel={fuel}
                    onClickCard={(f) => setSelectedFuelDetail(f)}
                  />
                </div>
              ))}

            </div>
          </section>

          {/* Section 2: Main Chart Area - 7-Day Trading Trends */}
          <section ref={trendRef} className={`scroll-mt-20 transition-all rounded-2xl ${activeTab === 'trend' ? 'ring-2 ring-blue-500 shadow-xl' : ''}`}>
            <PriceTrendChart historicalData={historicalData} />
          </section>

          {/* Section 3: All Thai Retail Fuel Types & Brand Comparison Matrix */}
          <section ref={retailRef} className={`scroll-mt-20 transition-all rounded-2xl ${activeTab === 'retail' ? 'ring-2 ring-blue-500 shadow-xl' : ''}`}>
            <PriceComparisonTable thaiPrices={thaiPrices} brandComparison={BRAND_COMPARISON} />
          </section>

          {/* Section 4: EPPO Feed & Oil Fund Executive Summary */}
          <section>
            <EPPOSummaryFeed
              announcements={announcements}
              oilFundStatus={oilFundStatus}
            />
          </section>

        </main>

        {/* Footer */}
        <footer className="mt-auto py-5 px-4 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          <p className="font-mono">AEVO OIL Analytics Dashboard • Powered by React, Recharts & Kapook BCP Live Data</p>
          <p className="mt-1 text-slate-500 font-sans">ข้อมูลอ้างอิงจาก สำนักงานนโยบายและแผนพลังงาน (สนพ.) และ สถาบันบริหารกองทุนพลังงาน</p>
        </footer>

      </div>

      {/* 3. Floating Mobile Bottom Quick-Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 z-40 px-3 py-2 flex items-center justify-around md:hidden text-white shadow-2xl">
        <button
          onClick={() => handleTabChange('overview')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-mono ${
            activeTab === 'overview' ? 'text-blue-400 font-bold' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => handleTabChange('global')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-mono ${
            activeTab === 'global' ? 'text-blue-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>WTI</span>
        </button>

        <button
          onClick={handleRefreshData}
          className="flex flex-col items-center justify-center w-10 h-10 -mt-5 rounded-full bg-blue-600 text-white shadow-lg shadow-blue-500/40 border-2 border-slate-900 active:scale-95 transition-transform"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        <button
          onClick={() => handleTabChange('retail')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-mono ${
            activeTab === 'retail' ? 'text-blue-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Fuel className="w-4 h-4" />
          <span>Retail</span>
        </button>

        <button
          onClick={() => handleTabChange('trend')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-mono ${
            activeTab === 'trend' ? 'text-blue-400 font-bold' : 'text-slate-400'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Trends</span>
        </button>
      </nav>

      {/* Modals & Drawers */}
      <AlertConfigModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        onTestAlert={handleTestAlert}
      />

      <AlertHistoryDrawer
        isOpen={isLogsModalOpen}
        onClose={() => setIsLogsModalOpen(false)}
        logs={logs}
        onClearLogs={handleClearLogs}
      />

      <FuelCalculator
        isOpen={isCalcModalOpen}
        onClose={() => setIsCalcModalOpen(false)}
        fuels={thaiPrices}
        thresholdTHB={settings.thresholdTHB}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 md:bottom-6 right-4 md:right-6 z-50 bg-white px-4 py-3 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2 shadow-xl rounded-xl animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}

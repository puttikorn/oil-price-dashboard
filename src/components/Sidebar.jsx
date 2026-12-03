import React from 'react';
import {
  LayoutDashboard,
  Globe,
  Fuel,
  TrendingUp,
  Bell,
  Calculator,
  Zap,
  ChevronRight,
  UserCheck,
  X
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  onOpenAlertModal,
  onOpenLogsModal,
  onOpenCalcModal,
  alertCount,
  isMobileMenuOpen,
  setIsMobileMenuOpen
}) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'global', label: 'Global Markets (WTI)', icon: Globe },
    { id: 'retail', label: 'Thai Retail Prices', icon: Fuel },
    { id: 'trend', label: 'Historical Trends', icon: TrendingUp }
  ];

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (setIsMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <>
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between px-3 py-3 mb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-lg text-white font-bold shadow-md shadow-blue-500/30">
              🛢️
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-tight flex items-center gap-1.5 font-sans">
                AEVO <span className="text-blue-400 font-mono text-sm">OIL</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-mono">Analytics & Alerts</p>
            </div>
          </div>

          {/* Close button for mobile drawer */}
          {setIsMobileMenuOpen && (
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Section */}
        <div className="space-y-6">
          <div>
            <p className="text-[10px] font-mono uppercase text-slate-500 font-bold px-3 mb-2 tracking-wider">
              CORE MANAGEMENT
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/80" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tools & Utilities */}
          <div>
            <p className="text-[10px] font-mono uppercase text-slate-500 font-bold px-3 mb-2 tracking-wider">
              ANALYTICAL TOOLS
            </p>
            <div className="space-y-1 text-xs">
              <button
                onClick={() => { onOpenAlertModal(); setIsMobileMenuOpen && setIsMobileMenuOpen(false); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span>Alert Settings</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono">RULE</span>
              </button>

              <button
                onClick={() => { onOpenCalcModal(); setIsMobileMenuOpen && setIsMobileMenuOpen(false); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Calculator className="w-4 h-4 text-emerald-400" />
                  <span>Fuel Calculator</span>
                </div>
              </button>

              <button
                onClick={() => { onOpenLogsModal(); setIsMobileMenuOpen && setIsMobileMenuOpen(false); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span>Alert Logs</span>
                </div>
                {alertCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-cyan-500 text-black font-mono font-bold text-[10px] flex items-center justify-center">
                    {alertCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* User / System Footer Status */}
      <div className="pt-4 border-t border-slate-800">
        <div className="bg-slate-800/60 p-3 rounded-xl flex items-center gap-2.5 border border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">Aevo Oil Analyst</p>
            <p className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Live Sync
            </p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-slate-900 text-white min-h-screen flex-col justify-between p-4 border-r border-slate-800 shrink-0 hidden md:flex">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Backdrop & Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Overlay Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Drawer Box */}
          <aside className="relative z-50 w-72 bg-slate-900 text-white h-full flex flex-col justify-between p-4 shadow-2xl border-r border-slate-800 animate-slideRight">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}

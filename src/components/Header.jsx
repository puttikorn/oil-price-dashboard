import React from 'react';
import {
  RefreshCw,
  Clock,
  Calendar,
  ChevronDown,
  Bell,
  Calculator,
  Zap,
  Menu
} from 'lucide-react';

export default function Header({
  lastUpdated,
  isRefreshing,
  onRefresh,
  autoRefreshSec,
  setAutoRefreshSec,
  onOpenAlertModal,
  onOpenLogsModal,
  onOpenCalcModal,
  alertCount,
  onToggleMobileMenu
}) {
  const formattedDate = new Date(lastUpdated).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Bangkok'
  });

  const formattedTime = new Date(lastUpdated).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Bangkok'
  });

  return (
    <header className="bg-white border-b border-slate-200 px-3 sm:px-4 md:px-6 py-3 md:py-4 mb-4 md:mb-6 shadow-xs">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-4">
        
        {/* Title & Mobile Hamburger Button */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-2.5">
            {/* Mobile Hamburger Button */}
            <button
              onClick={onToggleMobileMenu}
              className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 md:hidden transition-colors shrink-0"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-slate-800" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight font-sans">
                  Welcome back, Aevo Oil!
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-mono font-semibold border border-emerald-200 inline-flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  LIVE
                </span>
              </div>

              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 font-sans flex-wrap">
                <span>Real-time Price Overview</span>
                <span className="text-slate-300 hidden sm:inline">•</span>
                <span className="text-slate-600 font-mono text-[11px] md:text-xs flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 inline" />
                  {formattedDate} ({formattedTime} น.)
                </span>
              </p>
            </div>
          </div>

          {/* Quick Action Refresh for Mobile Header */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-blue-50 text-blue-600 md:hidden shrink-0 ml-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start md:justify-end border-t md:border-t-0 border-slate-100 pt-2.5 md:pt-0">
          
          {/* Date Filter Dropdown */}
          <div className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1.5 md:px-3 md:py-2 rounded-xl flex items-center gap-1.5 font-medium border border-slate-200">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Today (วันนี้)</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {/* Auto Refresh Selector */}
          <div className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1.5 md:px-3 md:py-2 rounded-xl flex items-center gap-1.5 font-medium border border-slate-200">
            <span className="text-slate-500 font-mono text-[10px] md:text-[11px]">FEED:</span>
            <select
              value={autoRefreshSec}
              onChange={(e) => setAutoRefreshSec(Number(e.target.value))}
              className="bg-transparent text-blue-600 font-mono focus:outline-none cursor-pointer text-xs font-bold"
            >
              <option value={60}>1m</option>
              <option value={300}>5m</option>
              <option value={1800}>30m</option>
              <option value={0}>Off</option>
            </select>
          </div>

          {/* Manual Refresh (Desktop) */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="btn-aevo-secondary text-xs hidden md:inline-flex"
            title="Manual Feed Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Mobile Shortcut Buttons */}
          <div className="flex items-center gap-1.5 md:hidden ml-auto">
            <button
              onClick={onOpenAlertModal}
              className="btn-aevo-primary text-xs py-1.5 px-2.5 flex items-center gap-1"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="text-[11px]">Alerts</span>
            </button>

            <button
              onClick={onOpenCalcModal}
              className="btn-aevo-secondary text-xs py-1.5 px-2.5 flex items-center gap-1"
            >
              <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            </button>

            <button
              onClick={onOpenLogsModal}
              className="btn-aevo-secondary text-xs py-1.5 px-2.5 relative flex items-center gap-1"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-600" />
              {alertCount > 0 && (
                <span className="w-3.5 h-3.5 rounded-full bg-cyan-500 text-black font-mono font-bold text-[9px] flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </button>
          </div>

        </div>

      </div>
    </header>
  );
}

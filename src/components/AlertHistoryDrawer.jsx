import React from 'react';
import { X, Zap, Trash2, CheckCircle2, MessageSquare, Mail } from 'lucide-react';

export default function AlertHistoryDrawer({ isOpen, onClose, logs, onClearLogs }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-fadeIn font-sans">
      <div className="aevo-card w-full max-w-md h-full p-5 border-l border-slate-200 shadow-2xl flex flex-col justify-between overflow-hidden">
        
        {/* Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 font-bold">
                <Zap className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm font-mono tracking-wide">ALERT DISPATCH LOGS</h3>
                <p className="text-xs text-slate-500">ประวัติการส่งสัญญาณแจ้งเตือนย้อนหลัง</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Logs List */}
          <div className="mt-4 space-y-3 max-h-[78vh] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs font-mono">
                NO DISPATCHED ALERTS FOUND
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="aevo-panel p-3.5 space-y-1.5 text-xs bg-slate-50/70 border border-slate-200">
                  <div className="flex items-center justify-between font-mono">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                      log.type.includes('LINE') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {log.type.includes('LINE') ? <MessageSquare className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
                      {log.type}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {log.timestamp}
                    </span>
                  </div>

                  <p className="text-slate-800 leading-normal font-sans pt-1 font-medium">
                    {log.message}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200/80 font-mono">
                    <span>ASSET: <strong className="text-slate-900">{log.fuelName}</strong></span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {log.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Clear Logs Button */}
        {logs.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <button
              onClick={onClearLogs}
              className="w-full btn-aevo-secondary text-xs py-2 justify-center text-rose-600 border-rose-200 hover:bg-rose-50 font-mono font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>CLEAR ALL LOGS</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

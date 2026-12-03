import React, { useState, useEffect } from 'react';
import { X, Bell, Send, CheckCircle2, MessageSquare, Mail, ExternalLink, Info } from 'lucide-react';

export default function AlertConfigModal({ isOpen, onClose, settings, onSaveSettings, onTestAlert }) {
  const [formData, setFormData] = useState({ ...settings });
  const [testSuccessMsg, setTestSuccessMsg] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  // Sync modal form state whenever settings prop updates or modal opens
  useEffect(() => {
    if (settings) {
      setFormData({ ...settings });
    }
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleToggleFuel = (fuelId) => {
    const targets = formData.targetFuels || [];
    if (targets.includes(fuelId)) {
      setFormData({ ...formData, targetFuels: targets.filter(id => id !== fuelId) });
    } else {
      setFormData({ ...formData, targetFuels: [...targets, fuelId] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(formData);
    onClose();
  };

  const handleRunTest = async () => {
    setIsTesting(true);
    setTestSuccessMsg('');
    await onTestAlert(formData);
    setIsTesting(false);
    setTestSuccessMsg('ส่งสัญญาณทดสอบเรียบร้อย! (หากส่งครั้งแรก โปรดเช็ก Inbox/Spam ใน Gmail/Live เพื่อคลิกปุ่ม Activate จาก FormSubmit 1 ครั้ง)');
    setTimeout(() => setTestSuccessMsg(''), 7000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn font-sans">
      <div className="aevo-card w-full max-w-xl p-5 md:p-6 relative border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 font-mono uppercase tracking-wide">LINE MESSAGING API & ALERT CONFIG</h2>
            <p className="text-xs text-slate-500">ตั้งค่าการแจ้งเตือนผ่าน LINE Messaging API และ Email Service</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Main Threshold Rule */}
          <div className="aevo-panel p-4 space-y-2 border-l-4 border-blue-600 bg-blue-50/30">
            <label className="font-bold text-slate-800 flex items-center justify-between font-mono">
              <span>ALERT THRESHOLD RULE</span>
              <span className="text-blue-600 text-sm">±{formData.thresholdTHB} THB/L</span>
            </label>
            <p className="text-[11px] text-slate-500">
              แจ้งเตือนเมื่อมีการประกาศปรับขึ้นหรือปรับลงราคาน้ำมันเกินเกณฑ์ที่กำหนด
            </p>
            <div className="flex items-center gap-3 pt-1">
              <input
                type="range"
                min="0.10"
                max="2.00"
                step="0.10"
                value={formData.thresholdTHB}
                onChange={(e) => setFormData({ ...formData, thresholdTHB: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <input
                type="number"
                step="0.10"
                value={formData.thresholdTHB}
                onChange={(e) => setFormData({ ...formData, thresholdTHB: Number(e.target.value) })}
                className="w-20 bg-white border border-slate-300 text-blue-600 font-mono text-center text-xs rounded-lg p-1.5 focus:outline-none focus:border-blue-600 font-bold shadow-2xs"
              />
            </div>
          </div>

          {/* LINE Messaging API Settings */}
          <div className="aevo-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.notifyLine}
                  onChange={(e) => setFormData({ ...formData, notifyLine: e.target.checked })}
                  className="w-3.5 h-3.5 accent-blue-600 rounded"
                />
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5 font-mono">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  LINE MESSAGING API (PUSH / BROADCAST)
                </span>
              </label>
              <a
                href="https://developers.line.biz/console/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-blue-600 hover:underline font-mono flex items-center gap-1 font-bold"
              >
                <span>Console</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {formData.notifyLine && (
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="text-slate-500 block mb-1 font-mono text-[10px] font-medium">CHANNEL ACCESS TOKEN</label>
                  <input
                    type="text"
                    placeholder="วาง Channel Access Token จาก LINE Console..."
                    value={formData.lineChannelToken || formData.lineToken || ""}
                    onChange={(e) => setFormData({ ...formData, lineChannelToken: e.target.value, lineToken: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono focus:outline-none focus:border-blue-600 font-bold text-xs shadow-2xs"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[10px]">TARGET USER ID / GROUP ID (OPTIONAL)</label>
                  <input
                    type="text"
                    placeholder="วาง User ID หรือเว้นว่างไว้เพื่อ Broadcast"
                    value={formData.lineUserId || ""}
                    onChange={(e) => setFormData({ ...formData, lineUserId: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-mono focus:outline-none focus:border-blue-600 text-xs shadow-2xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Email Notification Settings */}
          <div className="aevo-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.notifyEmail}
                  onChange={(e) => setFormData({ ...formData, notifyEmail: e.target.checked })}
                  className="w-3.5 h-3.5 accent-blue-600 rounded"
                />
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5 font-mono">
                  <Mail className="w-4 h-4 text-blue-600" />
                  EMAIL ALERTS (FORMSUBMIT SERVICE)
                </span>
              </label>
            </div>

            {formData.notifyEmail && (
              <div className="pt-1">
                <label className="text-slate-500 block mb-1 font-mono text-[10px] font-medium">RECIPIENT EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="puttikorn@live.com"
                  value={formData.emailAddress || ""}
                  onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-mono focus:outline-none focus:border-blue-600 text-xs shadow-2xs"
                />
              </div>
            )}
          </div>

          {/* Target Fuels Selection */}
          <div className="aevo-panel p-4 space-y-2">
            <label className="font-bold text-slate-800 block font-mono">TARGET FUELS (เลือกชนิดน้ำมันที่ต้องการติดตาม)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {[
                { id: 'g95', label: 'Gasohol 95' },
                { id: 'e20', label: 'Gasohol E20' },
                { id: 'g91', label: 'Gasohol 91' },
                { id: 'e85', label: 'Gasohol E85' },
                { id: 'diesel_b7', label: 'Diesel B7' },
                { id: 'diesel_b10', label: 'Diesel B10' },
                { id: 'diesel_b20', label: 'Diesel B20' },
                { id: 'premium_diesel', label: 'Premium Diesel' }
              ].map(fuel => (
                <button
                  type="button"
                  key={fuel.id}
                  onClick={() => handleToggleFuel(fuel.id)}
                  className={`p-2 rounded-lg border text-left font-mono text-[11px] transition-all flex items-center justify-between ${
                    (formData.targetFuels || []).includes(fuel.id)
                      ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span>{fuel.label}</span>
                  {(formData.targetFuels || []).includes(fuel.id) && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Alert Instructions Banner */}
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">การตั้งค่า LINE Channel Token:</span> วาง Channel Access Token ที่ออกให้จาก LINE Developers Console เพื่อส่ง Push/Broadcast เข้าไลน์ส่วนตัวหรือกลุ่มของคุณ
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleRunTest}
              disabled={isTesting}
              className="px-4 py-2 rounded-xl bg-slate-800 text-white font-mono font-bold hover:bg-slate-900 transition-colors flex items-center gap-1.5 shadow-2xs active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-blue-400" />
              <span>{isTesting ? 'กำลังส่ง...' : 'TEST ALERT NOW'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-mono hover:bg-slate-100 transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white font-mono font-bold hover:bg-blue-700 transition-colors shadow-md active:scale-95"
              >
                บันทึกการตั้งค่า
              </button>
            </div>
          </div>

          {testSuccessMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono animate-fadeIn flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{testSuccessMsg}</span>
            </div>
          )}

        </form>

      </div>
    </div>
  );
}

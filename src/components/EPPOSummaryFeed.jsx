import React, { useState } from 'react';
import { Sparkles, FileText, Landmark, ShieldAlert, CheckCircle2, Radio } from 'lucide-react';

export default function EPPOSummaryFeed({ announcements, oilFundStatus }) {
  const [filter, setFilter] = useState('all');

  const filteredAnnouncements = announcements.filter(item => {
    if (filter === 'increase') return item.category === 'price_increase';
    if (filter === 'decrease') return item.category === 'price_decrease';
    if (filter === 'freeze') return item.category === 'freeze_price';
    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      
      {/* EPPO Announcements & AI Summary Feed (2 Cols) */}
      <div className="lg:col-span-2 aevo-card p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-sans">
              <Radio className="w-4 h-4 text-blue-600 animate-pulse" />
              <span>สรุปประกาศ EPPO (สนพ.) & ข่าวน้ำมันล่าสุด</span>
            </h3>
            <p className="text-xs text-slate-500">
              วิเคราะห์และสรุปมติ กบง. และประกาศราคาขายปลีกแบบอัตโนมัติ
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-mono border border-slate-200">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition-all ${filter === 'all' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              ALL
            </button>
            <button
              onClick={() => setFilter('increase')}
              className={`px-2.5 py-1 rounded-lg transition-all ${filter === 'increase' ? 'aevo-badge-up' : 'text-slate-500 hover:text-slate-900'}`}
            >
              UP 🔺
            </button>
            <button
              onClick={() => setFilter('decrease')}
              className={`px-2.5 py-1 rounded-lg transition-all ${filter === 'decrease' ? 'aevo-badge-down' : 'text-slate-500 hover:text-slate-900'}`}
            >
              DOWN 🔻
            </button>
            <button
              onClick={() => setFilter('freeze')}
              className={`px-2.5 py-1 rounded-lg transition-all ${filter === 'freeze' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              FREEZE 🧊
            </button>
          </div>
        </div>

        {/* Feed List */}
        <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
          {filteredAnnouncements.map((item) => (
            <div
              key={item.id}
              className="aevo-panel p-4 hover:border-slate-300 transition-all space-y-2 border-l-4"
              style={{
                borderColor: item.category === 'price_increase' ? '#f43f5e' :
                             item.category === 'price_decrease' ? '#10b981' : '#2563eb'
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-mono font-bold ${
                    item.category === 'price_increase' ? 'aevo-badge-up' :
                    item.category === 'price_decrease' ? 'aevo-badge-down' :
                    'aevo-badge-blue'
                  }`}>
                    {item.impactTag}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    {item.source}
                  </span>
                </div>
                <span className="text-[11px] text-blue-600 font-mono font-medium">
                  {item.date} {item.time}
                </span>
              </div>

              <h4 className="font-bold text-slate-900 text-sm leading-snug">
                {item.title}
              </h4>

              <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                {item.summary}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 font-mono">
                <span>Effective: <strong className="text-slate-800">{item.effectiveDate}</strong></span>
                {item.isOfficial && (
                  <span className="text-emerald-600 flex items-center gap-1 text-[10px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    VERIFIED BY EPPO
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Oil Fund Balance Status (1 Col) */}
      <div className="aevo-card p-5 space-y-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 font-bold">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm font-sans">ฐานะกองทุนน้ำมันฯ</h3>
              <p className="text-xs text-slate-400 font-mono">Update: {oilFundStatus.lastUpdated}</p>
            </div>
          </div>

          <div className="space-y-3 my-3">
            <div className="aevo-panel p-3.5 border-l-4 border-rose-500 bg-rose-50/50">
              <div className="text-xs text-slate-500 font-mono uppercase">TOTAL DEFICIT BALANCE</div>
              <div className="text-2xl font-bold font-mono text-rose-600">
                {oilFundStatus.totalDeficitBillion} <span className="text-xs font-normal text-slate-500">พันล้านบาท</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="aevo-panel p-3">
                <div className="text-slate-400 text-[10px]">OIL ACCOUNT</div>
                <div className="font-mono font-bold text-rose-600 text-sm mt-0.5">
                  {oilFundStatus.oilAccountDeficit}B THB
                </div>
              </div>
              <div className="aevo-panel p-3">
                <div className="text-slate-400 text-[10px]">LPG ACCOUNT</div>
                <div className="font-mono font-bold text-rose-600 text-sm mt-0.5">
                  {oilFundStatus.lpgAccountDeficit}B THB
                </div>
              </div>
            </div>

            <div className="aevo-panel p-3 text-xs font-mono space-y-1">
              <div className="text-slate-500 text-[10px]">DIESEL SUBSIDY RATE</div>
              <div className="text-emerald-600 font-bold text-xs">
                ชดเชย ฿{oilFundStatus.monthlySubsidyRatePerLiterDiesel.toFixed(2)} บาท/ลิตร
              </div>
            </div>
          </div>
        </div>

        <div className="aevo-panel p-3.5 bg-blue-50/60 border border-blue-200 text-xs space-y-1 text-blue-900">
          <div className="font-bold flex items-center gap-1.5 text-blue-700 font-sans">
            <ShieldAlert className="w-4 h-4 text-blue-600" />
            ข้อแนะนำสำหรับผู้บริโภค
          </div>
          <p className="text-[11px] leading-relaxed text-blue-800 font-sans">
            แนะนำให้เติมน้ำมันเต็มถังก่อน 05:00 น. ในวันที่มีประกาศปรับขึ้นราคา &gt; 0.50 บาท/ลิตร
          </p>
        </div>
      </div>

    </div>
  );
}

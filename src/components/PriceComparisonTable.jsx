import React, { useState } from 'react';
import { Layers, ShieldCheck, Info, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function PriceComparisonTable({ thaiPrices, brandComparison }) {
  const [activeTab, setActiveTab] = useState('all_fuels');

  return (
    <div className="aevo-card p-5 space-y-4">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-sans">
            <Layers className="w-4.5 h-4.5 text-blue-600" />
            <span>All Thai Retail Fuel Types (ราคาน้ำมันขายปลีกทุกประเภท)</span>
          </h3>
          <p className="text-xs text-slate-500">
            อัปเดตราคาน้ำมันขายปลีกหน้าปั๊มเรียลไทม์ อ้างอิง Kapook Gas Price (บางจาก BCP & ทุกสถานี)
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium border border-slate-200">
          <button
            onClick={() => setActiveTab('all_fuels')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeTab === 'all_fuels' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            รายการน้ำมันทั้งหมด
          </button>
          <button
            onClick={() => setActiveTab('brands')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeTab === 'brands' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            เปรียบเทียบแยกค่าย (Brands)
          </button>
        </div>
      </div>

      {/* View 1: All Thai Retail Fuel Types Table */}
      {activeTab === 'all_fuels' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-mono">
                <th className="py-3 px-4 uppercase">Fuel Type (ประเภทน้ำมัน)</th>
                <th className="py-3 px-4 font-mono text-slate-700">CURRENT PRICE (THB/L)</th>
                <th className="py-3 px-4 font-mono text-slate-700">CHANGE (บาท)</th>
                <th className="py-3 px-4 font-mono text-slate-700">PREV PRICE</th>
                <th className="py-3 px-4 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {thaiPrices.map((fuel) => {
                const isUp = fuel.change > 0;
                const isDown = fuel.change < 0;

                return (
                  <tr key={fuel.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        fuel.category === 'gasoline' ? 'bg-amber-500' : 'bg-blue-600'
                      }`} />
                      <span>{fuel.name}</span>
                      {fuel.popular && (
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-blue-50 text-blue-600 font-mono font-medium">
                          TOP
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                      ฿{fuel.price.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-xs flex items-center gap-1 w-fit ${
                        isUp ? 'aevo-badge-up' : isDown ? 'aevo-badge-down' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {isUp && <TrendingUp className="w-3 h-3" />}
                        {isDown && <TrendingDown className="w-3 h-3" />}
                        {fuel.change === 0 && <Minus className="w-3 h-3" />}
                        <span>{isUp ? `+${fuel.change.toFixed(2)}` : isDown ? `${fuel.change.toFixed(2)}` : '0.00'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      ฿{fuel.prevPrice.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                        isUp ? 'bg-rose-50 text-rose-600 border border-rose-200' :
                        isDown ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                        'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {isUp ? 'ปรับขึ้น +0.50 บาท' : isDown ? 'ปรับลดราคา' : 'ตรึงราคาคงที่'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View 2: Brand Comparison Matrix */}
      {activeTab === 'brands' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-mono">
                <th className="py-3 px-4">BRAND</th>
                <th className="py-3 px-4 text-amber-600 font-mono">GASOHOL 95</th>
                <th className="py-3 px-4 text-emerald-600 font-mono">GASOHOL E20</th>
                <th className="py-3 px-4 text-blue-600 font-mono">DIESEL B7</th>
                <th className="py-3 px-4 text-cyan-600 font-mono">DIESEL B10</th>
                <th className="py-3 px-4 text-purple-600 font-mono">DIESEL B20</th>
                <th className="py-3 px-4 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {brandComparison.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    {item.brand}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">฿{item.g95.toFixed(2)}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">฿{item.e20.toFixed(2)}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">฿{item.b7.toFixed(2)}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">฿{item.b10.toFixed(2)}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">฿{item.b20.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-mono ${
                      item.status.includes('สูงกว่า')
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 pt-3 font-mono">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-blue-600" />
          อ้างอิงราคามาตรฐานกทม. และปริมณฑล จาก Kapook Gas Price (บางจาก BCP & ปตท. PTT)
        </span>
        <span className="text-slate-400">Total items: {thaiPrices.length}</span>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { TrendingUp, BarChart2, Calendar } from 'lucide-react';

export default function PriceTrendChart({ historicalData }) {
  const [selectedLines, setSelectedLines] = useState({
    wtiTHB: true,
    g95: true,
    e20: true,
    diesel_b7: true,
    diesel_b10: true,
    diesel_b20: false
  });

  const toggleLine = (key) => {
    setSelectedLines(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-xl shadow-xl text-xs space-y-1 font-mono">
          <p className="font-bold text-slate-800 border-b border-slate-100 pb-1 flex items-center justify-between gap-3">
            <span>DATE: {label}</span>
          </p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4 py-0.5">
              <span className="flex items-center gap-1.5 font-medium" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-mono font-bold text-slate-900">
                ฿{Number(entry.value).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="aevo-card p-5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-sans">
            <BarChart2 className="w-4.5 h-4.5 text-blue-600" />
            <span>7-Day Trading Trend (แนวโน้มราคา 7 วันย้อนหลัง)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Comparison of WTI Crude Oil (converted to THB/Liter) vs Thai Retail Fuel Types
          </p>
        </div>

        {/* Line toggles */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <button
            onClick={() => toggleLine('wtiTHB')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.wtiTHB ? 'bg-blue-50 text-blue-600 border-blue-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            WTI (THB)
          </button>
          <button
            onClick={() => toggleLine('g95')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.g95 ? 'bg-rose-50 text-rose-600 border-rose-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            G95
          </button>
          <button
            onClick={() => toggleLine('e20')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.e20 ? 'bg-emerald-50 text-emerald-600 border-emerald-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            E20
          </button>
          <button
            onClick={() => toggleLine('diesel_b7')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.diesel_b7 ? 'bg-blue-50 text-blue-600 border-blue-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            B7
          </button>
          <button
            onClick={() => toggleLine('diesel_b10')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.diesel_b10 ? 'bg-cyan-50 text-cyan-600 border-cyan-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            B10
          </button>
          <button
            onClick={() => toggleLine('diesel_b20')}
            className={`px-2.5 py-1 rounded-lg border transition-all ${
              selectedLines.diesel_b20 ? 'bg-purple-50 text-purple-600 border-purple-200 font-bold' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            B20
          </button>
        </div>
      </div>

      <div className="h-72 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              domain={['auto', 'auto']}
              tickFormatter={(v) => `฿${v}`}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', fontFamily: 'JetBrains Mono' }} />

            {selectedLines.wtiTHB && (
              <Line
                type="monotone"
                dataKey="wtiTHB"
                name="WTI Price (THB/L)"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#2563eb' }}
                activeDot={{ r: 6 }}
              />
            )}

            {selectedLines.g95 && (
              <Line
                type="monotone"
                dataKey="g95"
                name="Gasohol 95"
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#f43f5e' }}
                activeDot={{ r: 6 }}
              />
            )}

            {selectedLines.e20 && (
              <Line
                type="monotone"
                dataKey="e20"
                name="Gasohol E20"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 3, fill: '#10b981' }}
              />
            )}

            {selectedLines.diesel_b7 && (
              <Line
                type="monotone"
                dataKey="diesel_b7"
                name="Diesel B7"
                stroke="#0284c7"
                strokeWidth={2}
                dot={{ r: 3, fill: '#0284c7' }}
              />
            )}

            {selectedLines.diesel_b10 && (
              <Line
                type="monotone"
                dataKey="diesel_b10"
                name="Diesel B10"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={{ r: 3, fill: '#06b6d4' }}
              />
            )}

            {selectedLines.diesel_b20 && (
              <Line
                type="monotone"
                dataKey="diesel_b20"
                name="Diesel B20"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ r: 3, fill: '#8b5cf6' }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { X, Calculator, Sparkles, Fuel, Sliders } from 'lucide-react';

export default function FuelCalculator({ isOpen, onClose, fuels, thresholdTHB = 0.50 }) {
  const [selectedFuelId, setSelectedFuelId] = useState('g95');
  const [tankCapacity, setTankCapacity] = useState(45);
  const [currentLevelPercent, setCurrentLevelPercent] = useState(20);
  const [dynamicThreshold, setDynamicThreshold] = useState(thresholdTHB);

  // Sync dynamicThreshold whenever thresholdTHB prop from Alert Settings changes
  useEffect(() => {
    setDynamicThreshold(thresholdTHB);
  }, [thresholdTHB, isOpen]);

  if (!isOpen) return null;

  // Find currently selected fuel item
  const currentFuel = fuels.find(f => f.id === selectedFuelId) || fuels[0];
  
  // Calculate precise liters required to fill up
  const litersToFill = Number((tankCapacity * (1 - currentLevelPercent / 100)).toFixed(2));
  
  // Calculate Total Estimated Cost based on selected fuel price
  const totalCostCurrent = Number((litersToFill * currentFuel.price).toFixed(2));
  
  // Calculate potential cost extra based on dynamic alert threshold rule
  const diffPerLiter = Number(dynamicThreshold) || 0.50;
  const costDiff = Number((litersToFill * diffPerLiter).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn font-sans">
      <div className="aevo-card w-full max-w-lg p-5 sm:p-6 relative border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 font-bold shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 font-mono uppercase tracking-wide">FUEL COST ESTIMATOR</h2>
            <p className="text-xs text-slate-500">คำนวณงบประมาณการเติมน้ำมันและส่วนต่างตาม Alert Threshold</p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          
          {/* 1. Fuel selection */}
          <div className="aevo-panel p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 font-mono text-[10px]">1. SELECT FUEL ASSET (เลือกประเภทน้ำมัน)</label>
              <span className="text-blue-600 font-mono font-bold text-xs">฿{currentFuel.price.toFixed(2)} / L</span>
            </div>
            <select
              value={selectedFuelId}
              onChange={(e) => setSelectedFuelId(e.target.value)}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2.5 font-mono font-bold focus:outline-none focus:border-blue-600 shadow-2xs text-xs"
            >
              {fuels.map(f => (
                <option key={f.id} value={f.id}>
                  {f.name} — ฿{f.price.toFixed(2)} THB/Liter
                </option>
              ))}
            </select>
          </div>

          {/* 2. Tank Size Presets */}
          <div className="aevo-panel p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 font-mono text-[10px]">2. VEHICLE TANK CAPACITY (ขนาดถังน้ำมัน)</label>
              <span className="font-mono text-blue-600 font-bold text-sm">{tankCapacity} LITERS</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2 font-mono">
              {[
                { label: 'SEDAN (40L)', val: 40 },
                { label: 'MID-SEDAN (45L)', val: 45 },
                { label: 'SUV (55L)', val: 55 },
                { label: 'PICKUP (75L)', val: 75 }
              ].map(preset => (
                <button
                  type="button"
                  key={preset.val}
                  onClick={() => setTankCapacity(preset.val)}
                  className={`p-2 rounded-lg border text-[10px] text-center transition-all ${
                    tankCapacity === preset.val
                      ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="pt-1">
              <input
                type="range"
                min="20"
                max="100"
                value={tankCapacity}
                onChange={(e) => setTankCapacity(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Current fuel level */}
          <div className="aevo-panel p-3.5 space-y-2">
            <div className="flex items-center justify-between font-mono">
              <label className="font-bold text-slate-800 text-[10px]">3. CURRENT REMAINING FUEL (น้ำมันเหลือในถัง)</label>
              <span className="text-blue-600 font-bold">{currentLevelPercent}% ({litersToFill} L TO FILL)</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={currentLevelPercent}
              onChange={(e) => setCurrentLevelPercent(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* 4. Dynamic Alert Threshold Rule Setting */}
          <div className="aevo-panel p-3.5 space-y-2 border-l-4 border-amber-500 bg-amber-50/30">
            <div className="flex items-center justify-between font-mono">
              <label className="font-bold text-slate-800 text-[10px] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-600" />
                4. DYNAMIC ALERT THRESHOLD RULE (เกณฑ์การแจ้งเตือน)
              </label>
              <span className="text-amber-700 font-bold font-mono">±{diffPerLiter.toFixed(2)} THB/L</span>
            </div>
            <div className="flex items-center gap-3 pt-0.5">
              <input
                type="range"
                min="0.10"
                max="2.00"
                step="0.10"
                value={dynamicThreshold}
                onChange={(e) => setDynamicThreshold(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <span className="text-[10px] font-mono text-slate-500 shrink-0">
                (ซิงค์กับ Alert Settings)
              </span>
            </div>
          </div>

          {/* Result Calculation Summary */}
          <div className="aevo-panel p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-3">
            
            <div className="flex items-center justify-between text-slate-600 font-mono border-b border-blue-100 pb-2">
              <span className="flex items-center gap-1.5 text-slate-800 font-sans font-medium">
                <Fuel className="w-4 h-4 text-blue-600" />
                {currentFuel.name} @ ฿{currentFuel.price.toFixed(2)}/L
              </span>
              <span className="font-mono font-bold text-slate-900">{litersToFill} Liters</span>
            </div>

            <div className="flex items-baseline justify-between pt-1 font-mono">
              <div>
                <span className="text-slate-800 font-bold text-xs block">ESTIMATED TOTAL COST:</span>
                <span className="text-[10px] text-slate-500 font-normal">
                  ({litersToFill} L × ฿{currentFuel.price.toFixed(2)}/L)
                </span>
              </div>
              <span className="text-2xl font-bold text-blue-600 font-mono">
                ฿{totalCostCurrent.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-blue-200 flex items-center justify-between text-xs font-mono shadow-2xs">
              <span className="text-slate-600 flex items-center gap-1.5 font-sans">
                <Sparkles className="w-4 h-4 text-amber-500" />
                หากราคาปรับขึ้น +{diffPerLiter.toFixed(2)} THB/L (ตามเกณฑ์ Alert Rule):
              </span>
              <span className="font-bold text-rose-600">
                +฿{costDiff.toFixed(2)} THB EXTRA
              </span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-5 text-right">
          <button
            onClick={onClose}
            className="btn-aevo-primary text-xs py-2 px-5 font-mono"
          >
            CLOSE ESTIMATOR
          </button>
        </div>

      </div>
    </div>
  );
}

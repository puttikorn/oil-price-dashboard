import React from 'react';
import { TrendingUp, TrendingDown, Minus, Globe, Fuel, Truck, Leaf, ExternalLink } from 'lucide-react';

export function WTIKPICard({ wtiData, brentData }) {
  const isUp = wtiData.changeUSD > 0;
  const isDown = wtiData.changeUSD < 0;

  return (
    <div className="aevo-card p-5 relative overflow-hidden flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-xs font-mono tracking-wider uppercase">WTI-PERP INDEX</h3>
            <p className="text-[11px] text-slate-400 font-sans">Global Oil Market</p>
          </div>
        </div>
        <a
          href="https://th.investing.com/commodities/crude-oil"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg font-mono font-medium"
        >
          <span>Investing.com</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="my-2">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-slate-900">
            ${wtiData.priceUSD.toFixed(2)}
          </span>
          <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 ${
            isUp ? 'aevo-badge-up' : isDown ? 'aevo-badge-down' : 'bg-slate-100 text-slate-600'
          }`}>
            {isUp ? <TrendingUp className="w-3 h-3" /> : isDown ? <TrendingDown className="w-3 h-3" /> : null}
            <span>{isUp ? `+${wtiData.changeUSD.toFixed(2)}` : `${wtiData.changeUSD.toFixed(2)}`} ({wtiData.changePercent}%)</span>
          </span>
        </div>
        <div className="text-xs text-slate-500 font-mono mt-1">
          Approx: <strong className="text-blue-600">฿{wtiData.convertedTHBPerLiter.toFixed(2)}</strong> / Liter
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>24h High: ${wtiData.highUSD.toFixed(2)}</span>
        <span>Brent: ${brentData?.priceUSD || '82.30'}</span>
      </div>
    </div>
  );
}

export function FuelKPICard({ fuel, onClickCard }) {
  const isUp = fuel.change > 0;
  const isDown = fuel.change < 0;

  const getIcon = () => {
    if (fuel.id.includes('diesel')) return <Truck className="w-5 h-5 text-blue-600" />;
    if (fuel.id.includes('e20') || fuel.id.includes('e85')) return <Leaf className="w-5 h-5 text-emerald-600" />;
    return <Fuel className="w-5 h-5 text-amber-600" />;
  };

  const getBg = () => {
    if (fuel.id.includes('diesel')) return 'bg-blue-50';
    if (fuel.id.includes('e20') || fuel.id.includes('e85')) return 'bg-emerald-50';
    return 'bg-amber-50';
  };

  return (
    <div
      onClick={() => onClickCard && onClickCard(fuel)}
      className="aevo-card p-5 relative cursor-pointer hover:border-blue-300 transition-all flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${getBg()} flex items-center justify-center font-bold`}>
            {getIcon()}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-xs font-mono tracking-wider uppercase">{fuel.name}</h3>
            <p className="text-[11px] text-slate-400 font-sans">Kapook BCP Feed</p>
          </div>
        </div>
        {fuel.popular && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-mono font-semibold">
            TOP
          </span>
        )}
      </div>

      <div className="my-2">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-slate-900">
            ฿{fuel.price.toFixed(2)}
          </span>
          <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 ${
            isUp ? 'aevo-badge-up' : isDown ? 'aevo-badge-down' : 'bg-slate-100 text-slate-600'
          }`}>
            {isUp && <TrendingUp className="w-3 h-3" />}
            {isDown && <TrendingDown className="w-3 h-3" />}
            {fuel.change === 0 && <Minus className="w-3 h-3" />}
            <span>{isUp ? `+${fuel.change.toFixed(2)}` : isDown ? `${fuel.change.toFixed(2)}` : '0.00'}</span>
          </span>
        </div>
        <div className="text-xs text-slate-500 font-mono mt-1">THB / LITER</div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>Prev: ฿{fuel.prevPrice.toFixed(2)}</span>
        <span className="text-blue-600 font-medium">Details →</span>
      </div>
    </div>
  );
}

import React from 'react';
import { RGBHistogram } from '../types';

interface HistogramWaveformProps {
  histogram?: RGBHistogram;
  title?: string;
  className?: string;
}

export const HistogramWaveform: React.FC<HistogramWaveformProps> = ({
  histogram,
  title = 'RGB & Luminance Histogram',
  className = '',
}) => {
  if (!histogram) {
    return (
      <div className={`bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 ${className}`}>
        <div className="text-xs font-mono text-zinc-500 mb-2">{title}</div>
        <div className="h-28 flex items-center justify-center text-xs text-zinc-600 font-mono">
          Data histogram belum tersedia
        </div>
      </div>
    );
  }

  // Draw 64 downsampled bars for clean SVG rendering
  const step = 4;
  const barsCount = 64;
  const lumaBars: number[] = [];
  const rBars: number[] = [];
  const gBars: number[] = [];
  const bBars: number[] = [];

  for (let i = 0; i < barsCount; i++) {
    const idx = i * step;
    lumaBars.push(histogram.luma[idx] || 0);
    rBars.push(histogram.r[idx] || 0);
    gBars.push(histogram.g[idx] || 0);
    bBars.push(histogram.b[idx] || 0);
  }

  return (
    <div className={`bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-mono font-medium text-zinc-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          {title}
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1 text-rose-400">
            <span className="w-2 h-2 rounded-sm bg-rose-500"></span> R
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-sm bg-emerald-500"></span> G
          </span>
          <span className="flex items-center gap-1 text-sky-400">
            <span className="w-2 h-2 rounded-sm bg-sky-500"></span> B
          </span>
          <span className="flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-sm bg-zinc-300"></span> Luma
          </span>
        </div>
      </div>

      <div className="relative h-28 w-full bg-zinc-950/80 rounded-lg p-2 border border-zinc-800/80 overflow-hidden flex items-end">
        {/* Subtle grid lines */}
        <div className="absolute inset-0 grid grid-cols-4 pointer-events-none opacity-15 border-t border-b border-zinc-700">
          <div className="border-r border-zinc-700"></div>
          <div className="border-r border-zinc-700"></div>
          <div className="border-r border-zinc-700"></div>
          <div></div>
        </div>

        {/* SVG Histogram Curves */}
        <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${barsCount} 100`} preserveAspectRatio="none">
          {/* Shadow/Luma filled area */}
          <polygon
            points={`0,100 ${lumaBars.map((v, i) => `${i},${100 - v * 0.85}`).join(' ')} ${barsCount - 1},100`}
            fill="rgba(255, 255, 255, 0.12)"
          />

          {/* Red line */}
          <polyline
            points={rBars.map((v, i) => `${i},${100 - v * 0.85}`).join(' ')}
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Green line */}
          <polyline
            points={gBars.map((v, i) => `${i},${100 - v * 0.85}`).join(' ')}
            fill="none"
            stroke="#10b981"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Blue line */}
          <polyline
            points={bBars.map((v, i) => `${i},${100 - v * 0.85}`).join(' ')}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Axis markers */}
      <div className="flex justify-between text-[10px] font-mono text-zinc-500 mt-1.5 px-1">
        <span>0 (Shadows)</span>
        <span>64</span>
        <span>128 (Midtones)</span>
        <span>192</span>
        <span>255 (Highlights)</span>
      </div>
    </div>
  );
};

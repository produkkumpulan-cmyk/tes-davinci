import React, { useState } from 'react';
import { VideoMetadata, VideoAnalysisStats, ColorCorrectionParams } from '../types';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { buildColorCorrectionCssFilter } from '../utils/colorAlgorithms';
import { Wand2, Sun, Thermometer, Contrast, CheckCircle2, ArrowRight, ArrowLeft, Layers, Sliders, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

interface Step3ColorCorrectionProps {
  metadata: VideoMetadata;
  analysisStats: VideoAnalysisStats;
  correctionParams: ColorCorrectionParams;
  onUpdateParams?: (params: ColorCorrectionParams) => void;
  onResetToAuto?: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Step3ColorCorrection: React.FC<Step3ColorCorrectionProps> = ({
  metadata,
  analysisStats,
  correctionParams,
  onUpdateParams,
  onResetToAuto,
  onPrev,
  onNext,
}) => {
  const [showFineTune, setShowFineTune] = useState(false);
  const filterCss = buildColorCorrectionCssFilter(correctionParams);

  const handleParamChange = (key: keyof ColorCorrectionParams, val: number) => {
    if (onUpdateParams) {
      onUpdateParams({
        ...correctionParams,
        [key]: val,
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
              Step 3 dari 6 • Auto Color Correction
            </span>
            <h2 className="text-xl font-bold text-white">
              Koreksi Warna & Tone Leveling Otomatis
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Exposure, highlight/shadow recovery, kontras dasar, dan white balance disesuaikan secara otomatis berdasarkan data histogram.
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span className="px-3 py-1.5 text-xs font-mono rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Auto-Correction Aktif
          </span>
        </div>
      </div>

      {/* Before / After Video Comparison Slider */}
      <BeforeAfterSlider
        videoUrl={metadata.url}
        filterStyle={filterCss}
        beforeLabel="Original (Raw Footage)"
        afterLabel="Auto Color Corrected"
      />

      {/* Breakdown of What Was Automatically Fixed */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Exposure Adjustment Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span>EXPOSURE COMPENSATION</span>
            <Sun className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-2">
            <div className="text-xl font-bold font-mono text-white">
              {correctionParams.exposureEV > 0 ? `+${correctionParams.exposureEV}` : correctionParams.exposureEV} EV
            </div>
            <div className="text-[11px] text-zinc-400 font-mono mt-1">
              Target Mid-Gray: 124 Luma
            </div>
          </div>
          <div className="text-[11px] text-amber-400/90 font-mono bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">
            {correctionParams.exposureEV > 0 ? 'Menaikkan kecerahan midtone' : correctionParams.exposureEV < 0 ? 'Menurunkan highlight yang overexposed' : 'Exposure sudah seimbang'}
          </div>
        </div>

        {/* White Balance Neutralization */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span>WHITE BALANCE CORRECTION</span>
            <Thermometer className="w-4 h-4 text-sky-400" />
          </div>
          <div className="my-2">
            <div className="text-xl font-bold font-mono text-white">
              {correctionParams.tempCorrection > 0 ? `+${correctionParams.tempCorrection}` : correctionParams.tempCorrection} Temp
            </div>
            <div className="text-[11px] text-zinc-400 font-mono mt-1">
              Tint Offset: {correctionParams.tintCorrection}
            </div>
          </div>
          <div className="text-[11px] text-sky-400/90 font-mono bg-sky-500/10 border border-sky-500/20 px-2 py-1 rounded">
            {correctionParams.tempCorrection < 0 ? 'Menetralkan yellow cast berlebih' : correctionParams.tempCorrection > 0 ? 'Menetralkan blue cast dingin' : 'Keseimbangan RGB neutral'}
          </div>
        </div>

        {/* Dynamic Range & Contrast S-Curve */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span>KONTRAS & BLACK POINT</span>
            <Contrast className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-xl font-bold font-mono text-white">
              {correctionParams.contrastFactor}× Faktor
            </div>
            <div className="text-[11px] text-zinc-400 font-mono mt-1">
              Black: {correctionParams.blackPoint} • White: {correctionParams.whitePoint}
            </div>
          </div>
          <div className="text-[11px] text-emerald-400/90 font-mono bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded">
            Kurva kontras dinamis diperluas
          </div>
        </div>

        {/* Highlights & Shadows Recovery */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1">
            <span>HIGHLIGHTS / SHADOWS</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="my-2">
            <div className="text-xl font-bold font-mono text-white">
              +{correctionParams.shadowsLift}% Shadows
            </div>
            <div className="text-[11px] text-zinc-400 font-mono mt-1">
              Highlights: -{correctionParams.highlightsRecovery}%
            </div>
          </div>
          <div className="text-[11px] text-purple-400/90 font-mono bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded">
            Detail gelap & terang diselamatkan
          </div>
        </div>
      </div>

      {/* Optional Fine-Tuning Drawer */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFineTune(!showFineTune)}
            className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 hover:text-amber-300 transition cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            <span>{showFineTune ? 'Sembunyikan Slider Fine-Tune Manual' : 'Buka Slider Fine-Tune Manual (Opsional)'}</span>
            {showFineTune ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showFineTune && onResetToAuto && (
            <button
              onClick={onResetToAuto}
              className="flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset ke Kalkulasi Auto</span>
            </button>
          )}
        </div>

        {showFineTune && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-3 border-t border-zinc-800">
            {/* Exposure EV */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Exposure (EV)</span>
                <span className="text-white font-bold">{correctionParams.exposureEV} EV</span>
              </div>
              <input
                type="range"
                min="-2"
                max="2"
                step="0.1"
                value={correctionParams.exposureEV}
                onChange={(e) => handleParamChange('exposureEV', parseFloat(e.target.value))}
                className="accent-amber-500 w-full cursor-pointer"
              />
            </div>

            {/* Temperature Shift */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Color Temperature</span>
                <span className="text-white font-bold">{correctionParams.tempCorrection}</span>
              </div>
              <input
                type="range"
                min="-50"
                max="50"
                step="1"
                value={correctionParams.tempCorrection}
                onChange={(e) => handleParamChange('tempCorrection', parseInt(e.target.value))}
                className="accent-sky-500 w-full cursor-pointer"
              />
            </div>

            {/* Contrast Factor */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Kontras</span>
                <span className="text-white font-bold">{correctionParams.contrastFactor}×</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.8"
                step="0.05"
                value={correctionParams.contrastFactor}
                onChange={(e) => handleParamChange('contrastFactor', parseFloat(e.target.value))}
                className="accent-emerald-500 w-full cursor-pointer"
              />
            </div>

            {/* Saturation Factor */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Saturasi</span>
                <span className="text-white font-bold">{correctionParams.saturationFactor}×</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.8"
                step="0.05"
                value={correctionParams.saturationFactor}
                onChange={(e) => handleParamChange('saturationFactor', parseFloat(e.target.value))}
                className="accent-amber-500 w-full cursor-pointer"
              />
            </div>

            {/* Shadows Lift */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Shadows Lift</span>
                <span className="text-white font-bold">+{correctionParams.shadowsLift}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                step="1"
                value={correctionParams.shadowsLift}
                onChange={(e) => handleParamChange('shadowsLift', parseInt(e.target.value))}
                className="accent-purple-500 w-full cursor-pointer"
              />
            </div>

            {/* Highlights Recovery */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Highlights Recovery</span>
                <span className="text-white font-bold">-{correctionParams.highlightsRecovery}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                step="1"
                value={correctionParams.highlightsRecovery}
                onChange={(e) => handleParamChange('highlightsRecovery', parseInt(e.target.value))}
                className="accent-rose-500 w-full cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Step 2 (Analisis)</span>
        </button>

        <button
          onClick={onNext}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          <span>Lanjut ke Step 4: Auto Color Grading</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { VideoMetadata, VideoAnalysisStats, ColorCorrectionParams, ColorGradingPreset } from '../types';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { COLOR_GRADING_PRESETS, buildCombinedCssFilter } from '../utils/colorAlgorithms';
import { Palette, Sparkles, Check, ArrowRight, ArrowLeft, Wand2, Film } from 'lucide-react';

interface Step4ColorGradingProps {
  metadata: VideoMetadata;
  analysisStats: VideoAnalysisStats;
  correctionParams: ColorCorrectionParams;
  selectedPreset: ColorGradingPreset;
  onSelectPreset: (preset: ColorGradingPreset) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Step4ColorGrading: React.FC<Step4ColorGradingProps> = ({
  metadata,
  analysisStats,
  correctionParams,
  selectedPreset,
  onSelectPreset,
  onPrev,
  onNext,
}) => {
  const filterCss = buildCombinedCssFilter(correctionParams, selectedPreset);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
              Step 4 dari 6 • Auto Color Grading
            </span>
            <h2 className="text-xl font-bold text-white">
              Penerapan Mood & Grading Sinematik
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Sistem telah memilih look sinematik terbaik secara otomatis berdasarkan analisis mood & dynamic range.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 text-xs font-mono rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Preset Aktif: {selectedPreset.name}
          </span>
        </div>
      </div>

      {/* Before / After Video Comparison */}
      <BeforeAfterSlider
        videoUrl={metadata.url}
        filterStyle={filterCss}
        vignette={selectedPreset.vignette}
        beforeLabel="Original (Raw Video)"
        afterLabel={`Graded: ${selectedPreset.name}`}
      />

      {/* Mood Match Explanation Box */}
      <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-start gap-3">
        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 mt-0.5">
          <Film className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">
              Mengapa look ini dipilih otomatis:
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
              Mood: {analysisStats.detectedMood}
            </span>
          </div>
          <p className="text-xs text-zinc-300 mt-1">
            {selectedPreset.moodMatchReason} {selectedPreset.description}
          </p>
        </div>
      </div>

      {/* Preset Selector Carousel / Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-300 font-mono flex items-center gap-2">
            <span>OPSI ALTERNATIF PRESET SINEMATIK</span>
            <span className="text-[11px] font-normal text-zinc-500">(Default otomatis dipilih sistem, klik untuk mengganti)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COLOR_GRADING_PRESETS.map((preset) => {
            const isSelected = selectedPreset.id === preset.id;
            const isAutoRecommended = analysisStats.recommendedPresetId === preset.id;

            return (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset)}
                className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between group cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 border-amber-500 shadow-lg shadow-amber-500/10 scale-[1.02]'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                }`}
              >
                {/* Visual Color Swatch Ribbon */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-4 h-4 rounded-full border border-black/50 shadow-sm"
                      style={{ backgroundColor: preset.colorHex1 }}
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-black/50 shadow-sm -ml-2.5"
                      style={{ backgroundColor: preset.colorHex2 }}
                    />
                    <span className="text-[11px] font-mono font-medium text-zinc-400 ml-1">
                      {preset.badge}
                    </span>
                  </div>

                  {isAutoRecommended && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      AUTO PICK
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-sm font-bold text-white mb-1 flex items-center justify-between">
                    <span>{preset.name}</span>
                    {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-zinc-800 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>Sat: {(preset.saturation * 100).toFixed(0)}%</span>
                  <span>Kontras: {preset.contrast}×</span>
                  <span>Warmth: {preset.warmth > 0 ? `+${preset.warmth}` : preset.warmth}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Step 3 (Color Correction)</span>
        </button>

        <button
          onClick={onNext}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          <span>Lanjut ke Step 5: Proses Frame Rate 60 FPS</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

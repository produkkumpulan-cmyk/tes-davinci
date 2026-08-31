import React, { useEffect, useState } from 'react';
import { VideoMetadata, VideoAnalysisStats } from '../types';
import { analyzeVideoFrames, calculateAutoColorCorrection } from '../utils/videoAnalysis';
import { HistogramWaveform } from './HistogramWaveform';
import { Scan, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Activity, Thermometer, Sun, Contrast, Eye } from 'lucide-react';

interface Step2AnalysisProps {
  metadata: VideoMetadata;
  analysisStats: VideoAnalysisStats | null;
  onAnalysisComplete: (stats: VideoAnalysisStats) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Step2Analysis: React.FC<Step2AnalysisProps> = ({
  metadata,
  analysisStats,
  onAnalysisComplete,
  onPrev,
  onNext,
}) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Menginisialisasi analisis video...');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const runAnalysis = async () => {
      setIsAnalyzing(true);
      setProgress(5);
      setStatusText('Memuat video stream...');

      try {
        const stats = await analyzeVideoFrames(metadata.url, (pct, status) => {
          if (!isCancelled) {
            setProgress(pct);
            setStatusText(status);
          }
        });

        if (!isCancelled) {
          setProgress(100);
          setStatusText('Analisis selesai! Mengalkulasi kalibrasi warna...');
          setIsAnalyzing(false);
          onAnalysisComplete(stats);
        }
      } catch (err) {
        if (!isCancelled) {
          setStatusText('Gagal menganalisis: ' + (err as Error).message);
          setIsAnalyzing(false);
        }
      }
    };

    if (!analysisStats) {
      runAnalysis();
    } else {
      setProgress(100);
      setStatusText('Analisis frame selesai.');
    }

    return () => {
      isCancelled = true;
    };
  }, [metadata.url]);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Scan className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
                Step 2 dari 6 • Analisis Otomatis
              </span>
              <h2 className="text-xl font-bold text-white">
                Sistem Analisis Frame & Karakteristik Warna
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAnalyzing ? (
              <span className="px-3 py-1 text-xs font-mono rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                Menganalisis video...
              </span>
            ) : (
              <span className="px-3 py-1 text-xs font-mono rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Analisis Lengkap
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar & Status Text */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-zinc-300">{statusText}</span>
            <span className="text-amber-400 font-bold">{progress}%</span>
          </div>

          <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 rounded-full transition-all duration-300 ease-out shadow-[0_0_12px_rgba(245,158,11,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Analysis Metrics Grid (Visible once calculated) */}
      {analysisStats && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Average Exposure */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
                <span>EXPOSURE / LUMA</span>
                <Sun className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white font-mono">
                  {analysisStats.averageLuma} <span className="text-xs font-normal text-zinc-500">/ 255</span>
                </div>
                <div className="text-xs text-amber-400/90 mt-1 font-mono">
                  {analysisStats.dynamicRangeScore}
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800 text-[11px] text-zinc-500 font-mono flex justify-between">
                <span>Clipping Shadow: {analysisStats.shadowClipping}%</span>
                <span>Highlight: {analysisStats.highlightClipping}%</span>
              </div>
            </div>

            {/* Metric 2: White Balance / Color Temp */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
                <span>WHITE BALANCE</span>
                <Thermometer className="w-4 h-4 text-sky-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white font-mono">
                  {analysisStats.colorTempKelvin} <span className="text-xs font-normal text-zinc-500">Kelvin</span>
                </div>
                <div className="text-xs text-sky-400 mt-1 font-mono">
                  {analysisStats.colorTempKelvin > 6800
                    ? 'Warm Color Cast (+Red)'
                    : analysisStats.colorTempKelvin < 6200
                    ? 'Cool Color Cast (+Blue)'
                    : 'Balanced Neutral D65'}
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800 text-[11px] text-zinc-500 font-mono">
                Tint axis: {analysisStats.tintOffset > 0 ? '+Green' : analysisStats.tintOffset < 0 ? '+Magenta' : 'Neutral'} ({analysisStats.tintOffset})
              </div>
            </div>

            {/* Metric 3: Contrast Ratio */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
                <span>KONTRAS DASAR</span>
                <Contrast className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white font-mono">
                  {analysisStats.contrastRatio} <span className="text-xs font-normal text-zinc-500">ratio</span>
                </div>
                <div className="text-xs text-emerald-400 mt-1 font-mono">
                  Min: {analysisStats.minLuma} • Max: {analysisStats.maxLuma}
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800 text-[11px] text-zinc-500 font-mono">
                {analysisStats.contrastRatio < 0.45 ? 'Flat Log Curve' : 'Standard Contrast Range'}
              </div>
            </div>

            {/* Metric 4: Scene Mood & Recommended Look */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
                <span>SCENE MOOD TAG</span>
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-amber-300 font-mono truncate">
                  {analysisStats.detectedMood}
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  Saturasi Rata-rata: {Math.round(analysisStats.saturationLevel * 100)}%
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800 text-[11px] text-purple-400 font-mono truncate">
                Rekomendasi: {analysisStats.recommendedPresetId.replace('preset_', '')}
              </div>
            </div>
          </div>

          {/* Histogram Visualizer */}
          <HistogramWaveform
            histogram={analysisStats.histogram}
            title="Histogram Distribusi Pixel Video (R, G, B & Luminance Scope)"
          />

          {/* Bottom Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
            <button
              onClick={onPrev}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ganti / Pilih Video Lain</span>
            </button>

            <button
              onClick={onNext}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <span>Lanjut ke Step 3: Auto Color Correction</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

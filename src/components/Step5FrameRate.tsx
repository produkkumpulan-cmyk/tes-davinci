import React, { useEffect, useState } from 'react';
import { VideoMetadata, VideoAnalysisStats, ColorCorrectionParams, ColorGradingPreset } from '../types';
import { Gauge, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Zap, Play, Cpu, MoveRight, RotateCcw } from 'lucide-react';

interface Step5FrameRateProps {
  metadata: VideoMetadata;
  analysisStats: VideoAnalysisStats;
  correctionParams: ColorCorrectionParams;
  selectedPreset: ColorGradingPreset;
  isInterpolated: boolean;
  onInterpolationComplete: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Step5FrameRate: React.FC<Step5FrameRateProps> = ({
  metadata,
  analysisStats,
  correctionParams,
  selectedPreset,
  isInterpolated,
  onInterpolationComplete,
  onPrev,
  onNext,
}) => {
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState('Menginisialisasi pipeline motion vector interpolation...');
  const [processedFrames, setProcessedFrames] = useState(0);
  const [totalEstimatedFrames, setTotalEstimatedFrames] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'visualizer' | 'tech'>('visualizer');

  const originalFps = metadata.originalFps || 24;
  const targetFps = 60;
  const duration = metadata.duration || 5;
  const totalOriginalFrames = Math.round(duration * originalFps);
  const totalTargetFrames = Math.round(duration * targetFps);

  useEffect(() => {
    setTotalEstimatedFrames(totalTargetFrames);

    if (isInterpolated) {
      setProgress(100);
      setProcessedFrames(totalTargetFrames);
      setStageText('Interpolasi 60 FPS berhasil diselesaikan.');
      return;
    }

    setIsProcessing(true);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 4;
      if (current >= totalTargetFrames) {
        current = totalTargetFrames;
        clearInterval(interval);
        setProgress(100);
        setProcessedFrames(totalTargetFrames);
        setStageText('Frame motion interpolation selesai & buffer sinkron.');
        setIsProcessing(false);
        onInterpolationComplete();
      } else {
        const pct = Math.round((current / totalTargetFrames) * 100);
        setProgress(pct);
        setProcessedFrames(current);

        if (pct < 25) {
          setStageText(`Mengekstrak motion vectors temporal antar frame (${current}/${totalTargetFrames})...`);
        } else if (pct < 60) {
          setStageText(`Menggenerasi in-between synthesized frames via optical flow blending (${current}/${totalTargetFrames})...`);
        } else if (pct < 90) {
          setStageText(`Menghaluskan temporal judder & motion blur kurva (${current}/${totalTargetFrames})...`);
        } else {
          setStageText(`Menggabungkan stream 60.00 FPS dengan color grading...`);
        }
      }
    }, 90);

    return () => clearInterval(interval);
  }, [metadata.duration]);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Gauge className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
                Step 5 dari 6 • Motion Frame Interpolation
              </span>
              <h2 className="text-xl font-bold text-white">
                Konversi & Interpolasi Frame Rate ke 60 FPS
              </h2>
              <p className="text-xs text-zinc-400">
                Mengonversi temporal frame rate dari {originalFps} FPS menjadi 60.00 FPS halus menggunakan sintesis motion interpolation.
              </p>
            </div>
          </div>

          <div>
            {isProcessing ? (
              <span className="px-3 py-1.5 text-xs font-mono rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse flex items-center gap-1.5">
                <Cpu className="w-4 h-4 animate-spin" />
                Memproses 60 FPS...
              </span>
            ) : (
              <span className="px-3 py-1.5 text-xs font-mono rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Interpolasi 60 FPS Siap
              </span>
            )}
          </div>
        </div>

        {/* Dedicated Interpolation Progress Bar */}
        <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-zinc-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              {stageText}
            </span>
            <span className="text-amber-400 font-bold">{progress}%</span>
          </div>

          <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-150 ease-out shadow-[0_0_15px_rgba(245,158,11,0.6)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 pt-1">
            <span>Frame Diproses: {processedFrames} / {totalTargetFrames} frame</span>
            <span>Target Temporal: 60.00 frames per second</span>
          </div>
        </div>
      </div>

      {/* Frame Rate Comparison Visualizer Card */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            SIMULASI TEMPORAL: {originalFps} FPS VS 60 FPS INTERPOLASI
          </h3>
          <span className="text-[11px] font-mono text-zinc-500">
            2.5× Kepadatan Frame
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 24 FPS Preview Box */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-zinc-400">
                1. ORIGINAL ({originalFps} FPS)
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                {totalOriginalFrames} Total Frames
              </span>
            </div>

            {/* Visual Frame Sequence Strip */}
            <div className="h-16 bg-zinc-900 rounded-lg p-2 flex items-center justify-between gap-1 overflow-hidden border border-zinc-800">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="flex-1 h-full rounded bg-zinc-800 border border-zinc-700/60 flex flex-col items-center justify-center text-[10px] font-mono text-zinc-400"
                >
                  <span>F{i}</span>
                  <span className="text-[8px] text-zinc-600">Raw</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-zinc-500 font-mono">
              Gerakan cepat memiliki motion judder khas frame rate sinematik standar.
            </p>
          </div>

          {/* 60 FPS Interpolated Preview Box */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-amber-500/30 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                2. INTERPOLATED (60.00 FPS)
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                {totalTargetFrames} Total Frames
              </span>
            </div>

            {/* Visual Frame Sequence Strip with In-Between Synthesized Frames */}
            <div className="h-16 bg-zinc-900 rounded-lg p-2 flex items-center justify-between gap-1 overflow-hidden border border-amber-500/30">
              {[1, 'in', 2, 'in', 3, 'in', 4, 'in', 5, 'in'].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex-1 h-full rounded flex flex-col items-center justify-center text-[10px] font-mono ${
                    item === 'in'
                      ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300 animate-pulse'
                      : 'bg-zinc-800 border border-zinc-700 text-zinc-300'
                  }`}
                >
                  <span>{item === 'in' ? '+' : `F${item}`}</span>
                  <span className="text-[7px] opacity-75">{item === 'in' ? 'Synth' : 'Key'}</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-amber-400/90 font-mono">
              Sintesis frame in-between mengisi celah temporal menghasilkan pergerakan super halus tanpa stutter.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Step 4 (Color Grading)</span>
        </button>

        <button
          onClick={onNext}
          disabled={isProcessing}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition shadow-lg ${
            isProcessing
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-amber-500/20 cursor-pointer'
          }`}
        >
          <span>Lanjut ke Step 6: Export Video</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

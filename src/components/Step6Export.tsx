import React, { useState } from 'react';
import { VideoMetadata, VideoAnalysisStats, ColorCorrectionParams, ColorGradingPreset, ExportFps, ExportConfig } from '../types';
import { renderAndExportVideo, RenderProgress } from '../utils/videoExporter';
import { Download, CheckCircle2, Film, Sparkles, RefreshCw, Cpu, FileVideo, HardDrive, Play, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Step6ExportProps {
  metadata: VideoMetadata;
  analysisStats: VideoAnalysisStats;
  correctionParams: ColorCorrectionParams;
  selectedPreset: ColorGradingPreset;
  onPrev: () => void;
  onResetWorkflow: () => void;
}

export const Step6Export: React.FC<Step6ExportProps> = ({
  metadata,
  analysisStats,
  correctionParams,
  selectedPreset,
  onPrev,
  onResetWorkflow,
}) => {
  const [selectedFps, setSelectedFps] = useState<ExportFps>(60);
  const [quality, setQuality] = useState<'standard' | 'high' | 'pro'>('high');
  const [isExporting, setIsExporting] = useState(false);
  const [renderProgress, setRenderProgress] = useState<RenderProgress | null>(null);
  const [exportedResult, setExportedResult] = useState<{
    blob: Blob;
    url: string;
    size: number;
    duration: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    setExportedResult(null);

    const config: ExportConfig = {
      fps: selectedFps,
      quality,
      codec: 'vp9_webm',
      includeAudio: true,
    };

    try {
      const result = await renderAndExportVideo(
        metadata.url,
        correctionParams,
        selectedPreset,
        config,
        (progress) => {
          setRenderProgress(progress);
        }
      );

      setExportedResult(result);
      setIsExporting(false);

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#10b981', '#38bdf8', '#fbbf24'],
        });
      } catch {
        // Confetti fallback
      }
    } catch (err) {
      setErrorMsg('Gagal me-render video: ' + (err as Error).message);
      setIsExporting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
              Step 6 dari 6 • Export & Download
            </span>
            <h2 className="text-xl font-bold text-white">
              Render Final & Download Video
            </h2>
            <p className="text-xs text-zinc-400">
              Pilih target frame rate dan kualitas encoding untuk me-render video hasil AutoGrade Studio.
            </p>
          </div>
        </div>
      </div>

      {/* Export Configuration Card */}
      {!exportedResult && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-6">
          {/* 1. Frame Rate Selection (Required: 30 FPS, 59.94 FPS, 60 FPS) */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-bold font-mono text-zinc-200 flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              1. PILIH TARGET EXPORT FRAME RATE:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option 60 FPS */}
              <label
                className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition ${
                  selectedFps === 60
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="export_fps"
                      value={60}
                      checked={selectedFps === 60}
                      onChange={() => setSelectedFps(60)}
                      className="accent-amber-500"
                    />
                    <span className="text-base font-bold font-mono text-white">60.00 FPS</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Hasil temporal motion paling mulus, standar modern untuk platform online & gaming.
                </p>
              </label>

              {/* Option 59.94 FPS */}
              <label
                className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition ${
                  selectedFps === 59.94
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="export_fps"
                      value={59.94}
                      checked={selectedFps === 59.94}
                      onChange={() => setSelectedFps(59.94)}
                      className="accent-amber-500"
                    />
                    <span className="text-base font-bold font-mono text-white">59.94 FPS</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                    59.9 NTSC
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Standar industri penyiaran (broadcast standard) Amerika Utara & Asia.
                </p>
              </label>

              {/* Option 30 FPS */}
              <label
                className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition ${
                  selectedFps === 30
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="export_fps"
                      value={30}
                      checked={selectedFps === 30}
                      onChange={() => setSelectedFps(30)}
                      className="accent-amber-500"
                    />
                    <span className="text-base font-bold font-mono text-white">30.00 FPS</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    STANDARD
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Ukuran file lebih hemat dengan frame rate standar web video.
                </p>
              </label>
            </div>
          </div>

          {/* Summary of applied treatments */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col gap-2 text-xs font-mono">
            <span className="text-zinc-400 font-bold uppercase">Ringkasan Pipeline Proses:</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-zinc-300">
              <div>• Color Correction: <span className="text-emerald-400 font-bold">Auto Balanced</span></div>
              <div>• Color Grading: <span className="text-amber-400 font-bold">{selectedPreset.name}</span></div>
              <div>• Target Framerate: <span className="text-sky-400 font-bold">{selectedFps} FPS</span></div>
            </div>
          </div>

          {/* Render Progress Bar (When rendering) */}
          {isExporting && renderProgress && (
            <div className="bg-zinc-950 p-5 rounded-xl border border-amber-500/40 flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-amber-300 flex items-center gap-2">
                  <Cpu className="w-4 h-4 animate-spin text-amber-400" />
                  {renderProgress.stage}
                </span>
                <span className="text-amber-400 font-bold">{renderProgress.percent}%</span>
              </div>

              <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-150 ease-out shadow-[0_0_15px_rgba(245,158,11,0.6)]"
                  style={{ width: `${renderProgress.percent}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                <span>Frame: {renderProgress.currentFrame} / {renderProgress.totalFrames}</span>
                <span>Speed: {renderProgress.fps} fps rendering</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="text-xs font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl">
              {errorMsg}
            </div>
          )}

          {/* Export Action Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={onPrev}
                disabled={isExporting}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-mono transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Step 5</span>
              </button>

              <button
                onClick={onResetWorkflow}
                disabled={isExporting}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white text-xs font-mono transition cursor-pointer"
              >
                Reset
              </button>
            </div>

            <button
              onClick={handleExport}
              disabled={isExporting}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm transition shadow-xl ${
                isExporting
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-amber-500/20 cursor-pointer'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Sedang Me-Render Video...' : `Export Video (${selectedFps} FPS)`}</span>
            </button>
          </div>
        </div>
      )}

      {/* Download Result View (After Export Finished) */}
      {exportedResult && (
        <div className="bg-zinc-900 border border-emerald-500/40 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Export Video Selesai!
                </h3>
                <p className="text-xs text-zinc-400">
                  Video telah sukses di-render pada {selectedFps} FPS dengan Auto Color Correction & Grading.
                </p>
              </div>
            </div>

            <span className="px-3 py-1 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              READY TO DOWNLOAD
            </span>
          </div>

          {/* Exported Video Player Preview */}
          <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 relative">
            <video
              src={exportedResult.url}
              controls
              autoPlay
              loop
              playsInline
              className="w-full h-full object-contain"
            />
          </div>

          {/* Specs Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500">FRAME RATE FINAL</div>
              <div className="text-sm font-bold text-amber-400 font-mono">{selectedFps} FPS</div>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500">COLOR PRESET</div>
              <div className="text-sm font-bold text-white font-mono truncate">{selectedPreset.name}</div>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500">UKURAN OUTPUT</div>
              <div className="text-sm font-bold text-white font-mono">{formatFileSize(exportedResult.size)}</div>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500">DURASI</div>
              <div className="text-sm font-bold text-white font-mono">{exportedResult.duration.toFixed(1)}s</div>
            </div>
          </div>

          {/* Download and New Video Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={onResetWorkflow}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Proses Video Baru</span>
            </button>

            <a
              href={exportedResult.url}
              download={`AutoGrade_${metadata.name.replace(/\.[^/.]+$/, '')}_${selectedFps}fps.webm`}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Download className="w-5 h-5" />
              <span>Download Hasil Video ({selectedFps} FPS)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

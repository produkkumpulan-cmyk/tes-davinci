import React, { useState, useRef } from 'react';
import { UploadCloud, FileVideo, Sparkles, AlertCircle, Play, CheckCircle2, ArrowRight } from 'lucide-react';
import { VideoMetadata } from '../types';
import { extractVideoMetadata } from '../utils/videoAnalysis';
import { createSampleVideoBlob } from '../utils/sampleVideo';

interface Step1UploadProps {
  metadata: VideoMetadata | null;
  onVideoSelected: (meta: VideoMetadata) => void;
  onNext: () => void;
}

export const Step1Upload: React.FC<Step1UploadProps> = ({
  metadata,
  onVideoSelected,
  onNext,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setErrorMsg('Harap pilih file format video (MP4, WebM, MOV, AVI, dll).');
      return;
    }
    setErrorMsg(null);
    try {
      const meta = await extractVideoMetadata(file);
      onVideoSelected(meta);
    } catch (err) {
      setErrorMsg('Gagal membaca video: ' + (err as Error).message);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSampleFootage = async () => {
    setIsGeneratingSample(true);
    setErrorMsg(null);
    try {
      const sample = await createSampleVideoBlob();
      const meta = await extractVideoMetadata(sample.file);
      onVideoSelected(meta);
    } catch (err) {
      setErrorMsg('Gagal membuat sample footage: ' + (err as Error).message);
    } finally {
      setIsGeneratingSample(false);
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
      {/* Introduction Card */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 sm:p-8 text-center flex flex-col items-center">
        <span className="px-3 py-1 text-xs font-mono font-medium rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-3">
          Step 1 dari 6 • Upload & Input Video
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
          Upload Video untuk Auto-Color Correction & 60 FPS
        </h2>
        <p className="text-sm text-zinc-400 max-w-xl">
          Sistem akan secara otomatis menganalisis exposure, dynamic range, white balance, dan menyiapkan interpolasi motion 60 FPS tanpa konfigurasi rumit.
        </p>

        {/* Dropzone Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`w-full mt-6 border-2 border-dashed rounded-2xl p-8 sm:p-12 transition-all flex flex-col items-center justify-center cursor-pointer ${
            isDragging
              ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
              : 'border-zinc-700/80 bg-zinc-950/60 hover:border-zinc-500 hover:bg-zinc-900/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-400 mb-4 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>

          <div className="text-base font-semibold text-zinc-200 mb-1">
            Drag & drop file video di sini, atau <span className="text-amber-400 underline decoration-amber-400/50">klik untuk memilih</span>
          </div>
          <div className="text-xs text-zinc-500 font-mono">
            Mendukung MP4, WebM, MOV, MKV (Semua resolusi: 720p, 1080p, 4K)
          </div>

          {/* Quick Demo Sample Video Option */}
          <div className="mt-6 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs text-zinc-400 font-mono">Belum punya video?</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSampleFootage();
              }}
              disabled={isGeneratingSample}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-medium transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              {isGeneratingSample ? 'Menyiapkan Video 24 FPS...' : 'Gunakan Sample Video Sinematik (24 FPS)'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 text-rose-400 text-xs font-mono bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Uploaded Video Metadata Card (If file selected) */}
      {metadata && (
        <div className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">
                Video Siap Dianalisis
              </h3>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              {metadata.name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Video Preview Player */}
            <div className="md:col-span-6 aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 relative group">
              <video
                src={metadata.url}
                controls
                muted
                playsInline
                className="w-full h-full object-contain"
              />
            </div>

            {/* Metadata Badges */}
            <div className="md:col-span-6 grid grid-cols-2 gap-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] font-mono text-zinc-500">DURASI VIDEO</div>
                <div className="text-base font-bold text-white font-mono">
                  {metadata.duration.toFixed(2)} detik
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] font-mono text-zinc-500">RESOLUSI ASLI</div>
                <div className="text-base font-bold text-white font-mono">
                  {metadata.width} × {metadata.height}
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] font-mono text-zinc-500">ESTIMASI FRAME RATE</div>
                <div className="text-base font-bold text-amber-400 font-mono flex items-center gap-1">
                  <span>~{metadata.originalFps} FPS</span>
                  <span className="text-[10px] text-zinc-500">(Cinematic)</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] font-mono text-zinc-500">UKURAN FILE</div>
                <div className="text-base font-bold text-white font-mono">
                  {formatFileSize(metadata.size)}
                </div>
              </div>

              <div className="col-span-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono text-zinc-500">ASPECT RATIO</div>
                  <div className="text-xs font-semibold text-zinc-300 font-mono">{metadata.aspectRatio}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono text-zinc-500">FORMAT / CODEC</div>
                  <div className="text-xs font-semibold text-zinc-300 font-mono">{metadata.mimeType}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Action to proceed */}
          <div className="flex justify-end pt-4 border-t border-zinc-800/80">
            <button
              onClick={onNext}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-amber-500/20"
            >
              <span>Lanjut: Mulai Analisis Otomatis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

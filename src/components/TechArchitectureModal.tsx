import React, { useState } from 'react';
import { X, Code2, Server, Cpu, BookOpen, Terminal, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

interface TechArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechArchitectureModal: React.FC<TechArchitectureModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'pseudocode' | 'backend' | 'limitations' | 'ffmpeg'>('pseudocode');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-mono">
                AutoGrade Studio — Logika, Pseudocode & Arsitektur Backend
              </h2>
              <p className="text-xs text-zinc-400">
                Spesifikasi algoritma Auto Color Correction, Grading & Interpolasi Frame Rate
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-zinc-800 bg-zinc-950 px-6 gap-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('pseudocode')}
            className={`py-3 px-3 border-b-2 font-medium transition flex items-center gap-2 ${
              activeTab === 'pseudocode'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            1. Logika & Pseudocode
          </button>
          <button
            onClick={() => setActiveTab('backend')}
            className={`py-3 px-3 border-b-2 font-medium transition flex items-center gap-2 ${
              activeTab === 'backend'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            2. Solusi Client vs Backend (RIFE)
          </button>
          <button
            onClick={() => setActiveTab('ffmpeg')}
            className={`py-3 px-3 border-b-2 font-medium transition flex items-center gap-2 ${
              activeTab === 'ffmpeg'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            3. FFmpeg Commands & Filter
          </button>
          <button
            onClick={() => setActiveTab('limitations')}
            className={`py-3 px-3 border-b-2 font-medium transition flex items-center gap-2 ${
              activeTab === 'limitations'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            4. Keterbatasan Browser & Solusi
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] text-zinc-300 text-xs font-sans flex flex-col gap-6">
          {activeTab === 'pseudocode' && (
            <div className="flex flex-col gap-5 font-mono">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-amber-400 font-bold text-sm mb-2">
                  // A. LOGIKA AUTO COLOR CORRECTION
                </div>
                <pre className="text-zinc-300 text-[11px] leading-relaxed overflow-x-auto">
{`FUNCTION AutoColorCorrection(frame_samples):
    // 1. Ekstrak Luminance Rec.709 & Histogram RGB
    FOR EACH frame IN frame_samples:
        FOR EACH pixel(r, g, b) IN frame:
            luma = 0.2126*r + 0.7152*g + 0.0722*b
            hist_luma[luma]++
            hist_r[r]++; hist_g[g]++; hist_b[b]++

    // 2. Hitung Exposure EV Offset (Target Mid-Tone 124)
    avg_luma = sum(hist_luma * i) / total_pixels
    exposure_ev = CLAMP((124 - avg_luma) / 80.0, -1.5, +1.5)

    // 3. Hitung Auto White Balance (Neutralize Color Cast)
    rb_ratio = avg_red / max(1, avg_blue)
    color_temp_kelvin = 6500 * (rb_ratio ^ 0.45)
    temp_correction = (6500 - color_temp_kelvin) / 100.0
    tint_correction = -1 * (avg_green - (avg_red + avg_blue)/2)

    // 4. Hitung Dynamic Range S-Curve (Black/White point stretching)
    contrast_factor = 1.0 + (0.5 - contrast_ratio) * 0.8

    RETURN { exposure_ev, temp_correction, tint_correction, contrast_factor }`}
                </pre>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-amber-400 font-bold text-sm mb-2">
                  // B. LOGIKA AUTO COLOR GRADING (SCENE MOOD MATCHING)
                </div>
                <pre className="text-zinc-300 text-[11px] leading-relaxed overflow-x-auto">
{`FUNCTION AutoSelectCinematicGrading(stats):
    IF stats.color_temp > 7000 OR (stats.avg_red > stats.avg_blue * 1.2):
        RETURN "Warm Cinematic Kodak" // Golden hour / outdoor portrait
    ELSE IF stats.color_temp < 5800 OR (stats.avg_blue > stats.avg_red * 1.15):
        RETURN "Cool Scandinavian Noir" // Urban night / gloomy
    ELSE IF stats.contrast_ratio < 0.45:
        RETURN "Teal & Orange Blockbuster" // Flat log to high-contrast cinematic
    ELSE:
        RETURN "Fuji Natural Vivid" // Landscape / vivid lifestyle`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'backend' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-white font-mono">
                Perbandingan Arsitektur: Client-Side vs Backend AI RIFE
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-2 text-amber-400 font-bold font-mono mb-2">
                    <Cpu className="w-4 h-4" />
                    Opsi (a): Full Client-Side (MVP Browser)
                  </div>
                  <ul className="space-y-1.5 text-zinc-300 text-[11px]">
                    <li>• <strong>Teknologi:</strong> HTML5 Canvas API + WebAssembly / WebCodecs + MediaRecorder.</li>
                    <li>• <strong>Kelebihan:</strong> 100% instan di browser, privasi video terjamin (tidak diupload ke server luar), zero cost server.</li>
                    <li>• <strong>Interpolasi:</strong> Temporal frame blending / linear motion blur antar keyframe.</li>
                    <li>• <strong>Sesuai untuk:</strong> Video durasi pendek-menengah (0–3 menit) pada resolusi 720p / 1080p.</li>
                  </ul>
                </div>

                <div className="bg-zinc-950 p-4 rounded-xl border border-amber-500/30">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold font-mono mb-2">
                    <Server className="w-4 h-4" />
                    Opsi (b): Client + Backend (Python + AI RIFE)
                  </div>
                  <ul className="space-y-1.5 text-zinc-300 text-[11px]">
                    <li>• <strong>Teknologi:</strong> FastAPI / Celery + PyTorch (Model RIFE v4.6 / IFRNet) + FFmpeg Native C++.</li>
                    <li>• <strong>Kelebihan:</strong> Optical flow deep learning kelas studio broadcast, tanpa ghosting/artefak temporal, mendukung 4K 120 FPS.</li>
                    <li>• <strong>Interpolasi:</strong> Neural network motion vector warp.</li>
                    <li>• <strong>Sesuai untuk:</strong> Video panjang resolusi tinggi di cloud GPU (T4 / A10G / L4).</li>
                  </ul>
                </div>
              </div>

              {/* Python Flask / FastAPI Reference */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 font-mono">
                <div className="text-zinc-400 text-xs font-bold mb-2">
                  Contoh Snippet Backend FastAPI + RIFE / FFmpeg:
                </div>
                <pre className="text-emerald-400 text-[11px] overflow-x-auto leading-relaxed">
{`# backend/main.py
from fastapi import FastAPI, UploadFile, BackgroundTasks
import subprocess

app = FastAPI()

@app.post("/api/grade-interpolate")
async def process_video(file: UploadFile, target_fps: float = 60.0):
    input_path = f"/tmp/{file.filename}"
    output_path = f"/tmp/graded_{target_fps}fps.mp4"
    
    # Simpan file input
    with open(input_path, "wb") as f:
        f.write(await file.read())
        
    # Eksekusi FFmpeg dengan minterpolate motion estimation (mci)
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", f"eq=contrast=1.15:brightness=0.04:saturation=1.1,minterpolate='fps={target_fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'",
        "-c:v", "libx264", "-preset", "slow", "-crf", "18",
        "-c:a", "aac", output_path
    ]
    subprocess.run(cmd, check=True)
    return {"download_url": f"/download/{output_path}"}`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'ffmpeg' && (
            <div className="flex flex-col gap-4 font-mono">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-amber-400 font-bold mb-2 text-xs">
                  1. Filter Auto Color Correction & Grading FFmpeg:
                </div>
                <pre className="text-zinc-300 text-[11px] leading-relaxed overflow-x-auto bg-zinc-900/80 p-3 rounded-lg">
{`# Exposure leveling + Curves contrast + White Balance temperature shift
ffmpeg -i input.mp4 -vf "curves=all='0/0 0.5/0.48 1/1',eq=contrast=1.12:brightness=0.03:saturation=1.18,colorbalance=rs=0.04:gs=0.01:bs=-0.03" -c:a copy output_graded.mp4`}
                </pre>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-amber-400 font-bold mb-2 text-xs">
                  2. Filter Motion Interpolation (24 fps -&gt; 60 fps / 59.94 fps):
                </div>
                <pre className="text-zinc-300 text-[11px] leading-relaxed overflow-x-auto bg-zinc-900/80 p-3 rounded-lg">
{`# Konversi 60 FPS menggunakan optical flow motion compensation (aobmc)
ffmpeg -i input.mp4 -filter:v "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -crf 18 output_60fps.mp4

# Konversi 59.94 FPS (NTSC standard)
ffmpeg -i input.mp4 -filter:v "minterpolate=fps=59.94:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -crf 18 output_5994fps.mp4`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'limitations' && (
            <div className="flex flex-col gap-4">
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl">
                <div className="flex items-center gap-2 text-amber-300 font-bold font-mono text-xs mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  Keterbatasan Eksekusi di Browser (Client-Side Only)
                </div>
                <p className="text-zinc-300 text-xs leading-relaxed">
                  WebAssembly dan Canvas MediaRecorder bekerja di dalam thread browser dengan keterbatasan alokasi memori (biasanya max ~2-4GB RAM per tab). Frame interpolation full-optical flow (komputasi intensif) pada resolusi 4K dapat menyebabkan browser melambat atau crash jika durasi video sangat panjang.
                </p>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <h4 className="text-xs font-bold text-white font-mono uppercase mb-2">
                  Rekomendasi Solusi Praktis:
                </h4>
                <div className="space-y-2 text-xs text-zinc-300">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>1. Browser Rendering (MVP Saat Ini):</strong> Menggunakan downsampled timeline sampling untuk analisis instan, WebGL/CSS filter pipeline untuk preview real-time, dan temporal synthesis blending untuk export cepat.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>2. Cloud GPU Backend (Skala Produksi):</strong> Deploy backend Python + Worker Queue (Celery + Redis) dengan model AI RIFE di Google Cloud Run / Vertex AI GPU untuk merender video 4K berkecepatan tinggi tanpa membebani browser pengguna.</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono transition"
          >
            Tutup Dokumentasi
          </button>
        </div>
      </div>
    </div>
  );
};

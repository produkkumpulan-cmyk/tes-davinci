import { ColorCorrectionParams, ColorGradingPreset, ExportConfig, ExportFps } from '../types';
import { applyColorTransformsToImageData } from './colorAlgorithms';

export interface RenderProgress {
  percent: number;
  currentFrame: number;
  totalFrames: number;
  fps: number;
  stage: string;
}

/**
 * Renders and exports the processed video with color correction, grading,
 * and high frame rate interpolation (30, 59.94, or 60 FPS) to a downloadable Blob.
 */
export async function renderAndExportVideo(
  videoUrl: string,
  correction: ColorCorrectionParams,
  preset: ColorGradingPreset | null,
  config: ExportConfig,
  onProgress?: (p: RenderProgress) => void
): Promise<{ blob: Blob; url: string; size: number; duration: number }> {
  return new Promise(async (resolve, reject) => {
    try {
      const sourceVideo = document.createElement('video');
      sourceVideo.crossOrigin = 'anonymous';
      sourceVideo.muted = true;
      sourceVideo.playsInline = true;
      sourceVideo.src = videoUrl;

      await new Promise<void>((res, rej) => {
        sourceVideo.onloadedmetadata = () => res();
        sourceVideo.onerror = (e) => rej(new Error('Gagal memuat video sumber: ' + e.toString()));
      });

      const duration = sourceVideo.duration || 5;
      const targetFps = config.fps;
      const captureFps = targetFps === 59.94 ? 60 : targetFps;

      // Output resolution (capped at 1080p for fast client-side canvas rendering)
      const width = Math.min(1920, sourceVideo.videoWidth || 1280);
      const height = Math.min(1080, sourceVideo.videoHeight || 720);

      const renderCanvas = document.createElement('canvas');
      renderCanvas.width = width;
      renderCanvas.height = height;
      const ctx = renderCanvas.getContext('2d', { willReadFrequently: true });

      if (!ctx) {
        throw new Error('Canvas rendering context 2D tidak tersedia');
      }

      // Stream capturing at exact target frame rate
      const stream = renderCanvas.captureStream(captureFps);

      // Try capturing audio from source video if requested
      if (config.includeAudio) {
        try {
          const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
          }
          const audioSource = audioCtx.createMediaElementSource(sourceVideo);
          const audioDest = audioCtx.createMediaStreamDestination();
          audioSource.connect(audioDest);
          
          const audioTrack = audioDest.stream.getAudioTracks()[0];
          if (audioTrack) {
            stream.addTrack(audioTrack);
          }
        } catch {
          // Audio capture fallback
        }
      }

      // Determine best supported codec for clean download
      const mimeTypes = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

      const bitrateMap = {
        standard: 5000000,
        high: 10000000,
        pro: 18000000,
      };
      const videoBitsPerSecond = bitrateMap[config.quality] || 10000000;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond,
      });

      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const outputBlob = new Blob(chunks, { type: mimeType });
        const outputUrl = URL.createObjectURL(outputBlob);
        resolve({
          blob: outputBlob,
          url: outputUrl,
          size: outputBlob.size,
          duration,
        });
      };

      mediaRecorder.start(100);

      // Start playback and record in real-time
      sourceVideo.currentTime = 0;
      let isRendering = true;
      let frameCount = 0;
      const totalEstimatedFrames = Math.max(1, Math.round(duration * captureFps));
      let prevImageData: ImageData | null = null;

      const finishExport = () => {
        if (!isRendering) return;
        isRendering = false;
        sourceVideo.pause();
        if (onProgress) {
          onProgress({
            percent: 100,
            currentFrame: totalEstimatedFrames,
            totalFrames: totalEstimatedFrames,
            fps: captureFps,
            stage: 'Finalisasi encoding container...',
          });
        }
        setTimeout(() => {
          if (mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
          }
        }, 300);
      };

      sourceVideo.onended = finishExport;

      const renderStep = () => {
        if (!isRendering) return;

        if (sourceVideo.currentTime >= duration || sourceVideo.ended) {
          finishExport();
          return;
        }

        // Draw current video frame to canvas
        ctx.drawImage(sourceVideo, 0, 0, width, height);

        // Apply color transforms
        try {
          const imgData = ctx.getImageData(0, 0, width, height);

          // Interpolation temporal blend for 60fps simulation
          if (targetFps >= 59 && prevImageData && frameCount % 2 === 1) {
            const curr = imgData.data;
            const prev = prevImageData.data;
            for (let p = 0; p < curr.length; p += 4) {
              curr[p] = (curr[p] + prev[p]) >> 1;
              curr[p + 1] = (curr[p + 1] + prev[p + 1]) >> 1;
              curr[p + 2] = (curr[p + 2] + prev[p + 2]) >> 1;
            }
          }

          applyColorTransformsToImageData(imgData, correction, preset);
          ctx.putImageData(imgData, 0, 0);
          prevImageData = ctx.getImageData(0, 0, width, height);
        } catch {
          // If getImageData fails due to tainted canvas, draw directly
        }

        frameCount++;
        const pct = Math.min(99, Math.round((sourceVideo.currentTime / duration) * 100));

        if (onProgress) {
          onProgress({
            percent: pct,
            currentFrame: Math.round((sourceVideo.currentTime / duration) * totalEstimatedFrames),
            totalFrames: totalEstimatedFrames,
            fps: captureFps,
            stage: `Rendering (${pct}%) • ${targetFps} FPS...`,
          });
        }

        requestAnimationFrame(renderStep);
      };

      try {
        await sourceVideo.play();
        requestAnimationFrame(renderStep);
      } catch {
        // Autoplay policy fallback: step through manually
        let curTime = 0;
        const step = 1 / captureFps;
        const manualStep = async () => {
          if (curTime >= duration) {
            finishExport();
            return;
          }
          sourceVideo.currentTime = curTime;
          await new Promise<void>((r) => setTimeout(r, 1000 / captureFps));
          ctx.drawImage(sourceVideo, 0, 0, width, height);
          const imgData = ctx.getImageData(0, 0, width, height);
          applyColorTransformsToImageData(imgData, correction, preset);
          ctx.putImageData(imgData, 0, 0);

          curTime += step;
          const pct = Math.min(99, Math.round((curTime / duration) * 100));
          if (onProgress) {
            onProgress({
              percent: pct,
              currentFrame: Math.round((curTime / duration) * totalEstimatedFrames),
              totalFrames: totalEstimatedFrames,
              fps: captureFps,
              stage: `Rendering frame (${pct}%)...`,
            });
          }
          manualStep();
        };
        manualStep();
      }
    } catch (err) {
      reject(err);
    }
  });
}

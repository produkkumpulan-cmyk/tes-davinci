import { VideoMetadata, VideoAnalysisStats, RGBHistogram, ColorCorrectionParams } from '../types';

/**
 * Extracts metadata from a video File or URL
 */
export function extractVideoMetadata(file: File): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;
      const duration = video.duration || 0;

      // Estimate aspect ratio
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const divisor = gcd(width, height);
      const aspect = `${width / divisor}:${height / divisor}`;

      // Default estimated framerate standard (typical mobile/camera: 24, 29.97, 30 or 60)
      const estimatedFps = 24;

      resolve({
        file,
        url,
        name: file.name,
        size: file.size,
        duration,
        width,
        height,
        aspectRatio: aspect === '16:9' || aspect === '4:3' || aspect === '9:16' ? aspect : `${width}x${height}`,
        originalFps: estimatedFps,
        mimeType: file.type || 'video/mp4',
      });
    };

    video.onerror = (e) => {
      reject(new Error('Gagal membaca metadata video: ' + e.toString()));
    };

    video.src = url;
  });
}

/**
 * Performs deep multi-frame video analysis using Canvas pixel sampling
 */
export async function analyzeVideoFrames(
  videoUrl: string,
  onProgress?: (percent: number, status: string) => void
): Promise<VideoAnalysisStats> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.src = videoUrl;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      reject(new Error('Canvas 2D context tidak tersedia'));
      return;
    }

    video.onloadedmetadata = async () => {
      const duration = video.duration || 5;
      const samplePoints = [0.15, 0.35, 0.55, 0.75, 0.9];
      const sampleCount = samplePoints.length;

      // Downsample resolution for fast, accurate statistics
      canvas.width = 320;
      canvas.height = Math.round((320 * (video.videoHeight || 180)) / (video.videoWidth || 320));

      const histR = new Array(256).fill(0);
      const histG = new Array(256).fill(0);
      const histB = new Array(256).fill(0);
      const histLuma = new Array(256).fill(0);

      let totalPixels = 0;
      let sumLuma = 0;
      let minLuma = 255;
      let maxLuma = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let highlightClippedPixels = 0;
      let shadowClippedPixels = 0;

      for (let i = 0; i < sampleCount; i++) {
        const targetTime = duration * samplePoints[i];
        
        if (onProgress) {
          const pct = Math.round(((i + 1) / (sampleCount + 1)) * 90);
          onProgress(pct, `Mengekstrak dan menganalisis frame sampel ${i + 1}/${sampleCount} (${targetTime.toFixed(1)}s)...`);
        }

        await seekToTime(video, targetTime);

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        for (let p = 0; p < data.length; p += 4) {
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          
          // Rec. 709 luminance calculation
          const luma = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);

          histR[r]++;
          histG[g]++;
          histB[b]++;
          histLuma[luma]++;

          sumLuma += luma;
          sumR += r;
          sumG += g;
          sumB += b;
          totalPixels++;

          if (luma < minLuma) minLuma = luma;
          if (luma > maxLuma) maxLuma = luma;

          if (luma >= 248) highlightClippedPixels++;
          if (luma <= 8) shadowClippedPixels++;
        }
      }

      if (onProgress) {
        onProgress(95, 'Mengalkulasi color cast, temperatur kelvin, dan tone curve optimal...');
      }

      const avgLuma = sumLuma / totalPixels;
      const avgR = sumR / totalPixels;
      const avgG = sumG / totalPixels;
      const avgB = sumB / totalPixels;

      // Color temperature calculation & tint
      // Neutral D65 daylight balance target has roughly balanced R, G, B
      const rbRatio = avgB > 0 ? avgR / avgB : 1;
      const estimatedKelvin = Math.round(6500 * Math.pow(rbRatio, 0.45));
      const tintOffset = Math.round(((avgG - (avgR + avgB) / 2) / 255) * 100);

      // Contrast ratio (Max Luma vs Min Luma spread)
      const contrastRatio = maxLuma > minLuma ? (maxLuma - minLuma) / 255 : 0.5;
      
      // Saturation estimate
      const maxChannelSum = Math.max(avgR, avgG, avgB);
      const minChannelSum = Math.min(avgR, avgG, avgB);
      const saturationLevel = maxChannelSum > 0 ? (maxChannelSum - minChannelSum) / maxChannelSum : 0.3;

      const highlightClipping = (highlightClippedPixels / totalPixels) * 100;
      const shadowClipping = (shadowClippedPixels / totalPixels) * 100;

      // Classify dynamic range
      let dynamicRangeScore = 'Optimal Balance';
      if (avgLuma < 80) dynamicRangeScore = 'Underexposed (Gelap)';
      else if (avgLuma > 175) dynamicRangeScore = 'Overexposed (Terlalu Terang)';
      else if (contrastRatio < 0.45) dynamicRangeScore = 'Low Contrast / Flat Log';
      else dynamicRangeScore = 'High Dynamic Range';

      // Detect scene mood & recommend preset
      let detectedMood = 'Neutral Daylight';
      let recommendedPresetId = 'preset_warm_cinematic';

      if (estimatedKelvin > 7000 || (avgR > avgB * 1.2)) {
        detectedMood = 'Golden Hour / Warm Sunset';
        recommendedPresetId = 'preset_warm_cinematic';
      } else if (estimatedKelvin < 5800 || (avgB > avgR * 1.15)) {
        detectedMood = 'Cool Overcast / Urban Blue';
        recommendedPresetId = 'preset_cool_moody';
      } else if (saturationLevel > 0.45) {
        detectedMood = 'Vibrant Landscapes / High Color';
        recommendedPresetId = 'preset_vivid_film';
      } else if (contrastRatio < 0.4) {
        detectedMood = 'Flat Log Footage';
        recommendedPresetId = 'preset_teal_orange';
      } else {
        detectedMood = 'Natural Cinematic Standard';
        recommendedPresetId = 'preset_warm_cinematic';
      }

      // Normalize histogram values for visual graph (scale max to 100)
      const maxVal = Math.max(...histLuma, ...histR, ...histG, ...histB);
      const normalize = (arr: number[]) => arr.map(v => (v / (maxVal || 1)) * 100);

      const histogram: RGBHistogram = {
        r: normalize(histR),
        g: normalize(histG),
        b: normalize(histB),
        luma: normalize(histLuma),
      };

      if (onProgress) {
        onProgress(100, 'Analisis selesai.');
      }

      resolve({
        averageLuma: Math.round(avgLuma),
        minLuma,
        maxLuma,
        contrastRatio: Number(contrastRatio.toFixed(2)),
        avgRed: Math.round(avgR),
        avgGreen: Math.round(avgG),
        avgBlue: Math.round(avgB),
        colorTempKelvin: estimatedKelvin,
        tintOffset,
        saturationLevel: Number(saturationLevel.toFixed(2)),
        highlightClipping: Number(highlightClipping.toFixed(1)),
        shadowClipping: Number(shadowClipping.toFixed(1)),
        dynamicRangeScore,
        detectedMood,
        recommendedPresetId,
        histogram,
      });
    };

    video.onerror = (e) => {
      reject(new Error('Gagal menganalisis frame video: ' + e.toString()));
    };
  });
}

function seekToTime(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    let timer: NodeJS.Timeout | number;
    const cleanup = () => {
      clearTimeout(timer as number);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };

    const onSeeked = () => {
      cleanup();
      resolve();
    };

    const onError = () => {
      cleanup();
      resolve(); // Gracefully resolve to not break entire analysis pipeline
    };

    // Safety timeout in case browser does not fire seeked event
    timer = setTimeout(() => {
      cleanup();
      resolve();
    }, 1500);

    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);

    const target = Math.min(Math.max(time, 0), Math.max(0.1, (video.duration || 1) - 0.05));
    if (Math.abs(video.currentTime - target) < 0.02) {
      cleanup();
      resolve();
    } else {
      video.currentTime = target;
    }
  });
}

/**
 * Derives Auto Color Correction parameters based on statistical video analysis
 */
export function calculateAutoColorCorrection(stats: VideoAnalysisStats): ColorCorrectionParams {
  // 1. Exposure EV calculation
  // Ideal mid-gray target luminance is around 128 (out of 255)
  const targetLuma = 124;
  const lumaDiff = targetLuma - stats.averageLuma;
  // Convert luma difference to EV offset (-1.5 to +1.5)
  let exposureEV = Number((lumaDiff / 80).toFixed(2));
  exposureEV = Math.max(-1.5, Math.min(1.5, exposureEV));

  // 2. Contrast Factor
  // If contrast ratio is low (flat log), boost contrast; if already clipped, soften
  let contrastFactor = 1.0;
  if (stats.contrastRatio < 0.5) {
    contrastFactor = 1.25 + (0.5 - stats.contrastRatio) * 0.8;
  } else if (stats.contrastRatio > 0.85) {
    contrastFactor = 0.95;
  }
  contrastFactor = Number(Math.max(0.8, Math.min(1.4, contrastFactor)).toFixed(2));

  // 3. Highlight Recovery & Shadow Lift
  let highlightsRecovery = 0;
  let shadowsLift = 0;

  if (stats.highlightClipping > 3) {
    highlightsRecovery = Math.min(45, Math.round(stats.highlightClipping * 3.5));
  }
  if (stats.shadowClipping > 3 || stats.averageLuma < 100) {
    shadowsLift = Math.min(50, Math.round((128 - stats.averageLuma) * 0.5 + stats.shadowClipping * 2));
  }

  // 4. White Balance (Kelvin & Tint neutralization)
  // Target 6500K neutral
  let tempCorrection = 0;
  if (stats.colorTempKelvin > 6800) {
    // Too warm -> cool it down
    tempCorrection = -Math.min(35, Math.round((stats.colorTempKelvin - 6500) / 100));
  } else if (stats.colorTempKelvin < 6200) {
    // Too cool -> warm it up
    tempCorrection = Math.min(35, Math.round((6500 - stats.colorTempKelvin) / 100));
  }

  const tintCorrection = -Math.round(stats.tintOffset * 0.6);

  // 5. Saturation
  let saturationFactor = 1.05;
  if (stats.saturationLevel < 0.2) {
    saturationFactor = 1.25; // boost dull footage
  } else if (stats.saturationLevel > 0.6) {
    saturationFactor = 0.92; // tame oversaturated footage
  }

  return {
    exposureEV,
    contrastFactor,
    shadowsLift,
    highlightsRecovery,
    tempCorrection,
    tintCorrection,
    saturationFactor,
    gamma: 1.0,
    blackPoint: Math.max(0, stats.minLuma > 20 ? 12 : 4),
    whitePoint: Math.min(255, stats.maxLuma < 235 ? 245 : 255),
  };
}

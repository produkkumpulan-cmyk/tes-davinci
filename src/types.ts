export interface VideoMetadata {
  file: File | null;
  url: string;
  name: string;
  size: number;
  duration: number;
  width: number;
  height: number;
  aspectRatio: string;
  originalFps: number;
  mimeType: string;
}

export interface RGBHistogram {
  r: number[];
  g: number[];
  b: number[];
  luma: number[];
}

export interface VideoAnalysisStats {
  averageLuma: number; // 0 - 255
  minLuma: number;
  maxLuma: number;
  contrastRatio: number;
  avgRed: number;
  avgGreen: number;
  avgBlue: number;
  colorTempKelvin: number;
  tintOffset: number; // Green-Magenta axis (-100 to +100)
  saturationLevel: number; // 0 to 1
  highlightClipping: number; // percentage of blown out pixels
  shadowClipping: number; // percentage of crushed blacks
  dynamicRangeScore: string; // 'Optimal' | 'Underexposed' | 'Overexposed' | 'Low Contrast' | 'High Dynamic Range'
  detectedMood: string;
  recommendedPresetId: string;
  histogram: RGBHistogram;
}

export interface ColorCorrectionParams {
  exposureEV: number; // -2.0 to +2.0
  contrastFactor: number; // 0.5 to 1.8
  shadowsLift: number; // -100 to +100
  highlightsRecovery: number; // -100 to +100
  tempCorrection: number; // Kelvin shift (-50 to +50)
  tintCorrection: number; // -50 to +50
  saturationFactor: number; // 0.5 to 1.5
  gamma: number; // 0.8 to 1.4
  blackPoint: number; // 0 to 20
  whitePoint: number; // 235 to 255
}

export interface ColorGradingPreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  moodMatchReason: string;
  colorHex1: string;
  colorHex2: string;
  lift: [number, number, number]; // Shadows RGB shift [-0.2 to 0.2]
  gamma: [number, number, number]; // Midtones RGB shift [-0.2 to 0.2]
  gain: [number, number, number]; // Highlights RGB shift [-0.2 to 0.2]
  saturation: number; // 0.6 to 1.6
  contrast: number; // 0.8 to 1.4
  warmth: number; // -30 to +30
  vignette: number; // 0 to 0.5
  cssFilterPreview: string;
}

export type ExportFps = 30 | 59.94 | 60;

export interface ExportConfig {
  fps: ExportFps;
  quality: 'standard' | 'high' | 'pro';
  codec: 'h264_mp4' | 'vp9_webm';
  includeAudio: boolean;
}

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

import { ColorCorrectionParams, ColorGradingPreset } from '../types';

export const COLOR_GRADING_PRESETS: ColorGradingPreset[] = [
  {
    id: 'preset_warm_cinematic',
    name: 'Warm Cinematic Kodak',
    badge: 'Kuning-Emas Hangat',
    description: 'Tone hangat lembut dengan highlight keemasan, shadow kecoklatan, dan roll-off kontras organik khas seluloid film.',
    moodMatchReason: 'Cocok untuk video outdoor, portrait, golden hour, atau footage bernuansa hangat emosional.',
    colorHex1: '#f59e0b',
    colorHex2: '#b45309',
    lift: [0.06, 0.02, -0.04], // warm shadows
    gamma: [0.05, 0.01, -0.03],
    gain: [0.08, 0.03, -0.05], // golden highlights
    saturation: 1.12,
    contrast: 1.15,
    warmth: 18,
    vignette: 0.18,
    cssFilterPreview: 'sepia(0.18) saturate(1.15) contrast(1.12) brightness(1.02) hue-rotate(-6deg)',
  },
  {
    id: 'preset_cool_moody',
    name: 'Cool Scandinavian Noir',
    badge: 'Biru Teduh & Misterius',
    description: 'Tone dingin modern dengan shadow kebiruan, desaturasi halus pada highlight, dan kontras tegas bergaya film thriller.',
    moodMatchReason: 'Sempurna untuk adegan mendung, arsitektur urban, malam hari, atau atmosfer dramatis.',
    colorHex1: '#0ea5e9',
    colorHex2: '#1e3a8a',
    lift: [-0.03, 0.01, 0.08], // blue shadows
    gamma: [-0.02, 0.0, 0.05],
    gain: [-0.04, 0.01, 0.06], // cool highlights
    saturation: 0.94,
    contrast: 1.22,
    warmth: -22,
    vignette: 0.22,
    cssFilterPreview: 'sepia(0.1) saturate(0.95) contrast(1.2) brightness(0.98) hue-rotate(185deg)',
  },
  {
    id: 'preset_teal_orange',
    name: 'Teal & Orange Blockbuster',
    badge: 'Sinematik Hollywood',
    description: 'Pemisahan warna legendaris: shadow bernuansa teal/cyan yang kontras dengan skin-tone dan highlight jingga keemasan.',
    moodMatchReason: 'Memberikan kedalaman visual instan dengan kontras warna komplementer paling populer di industri film.',
    colorHex1: '#06b6d4',
    colorHex2: '#f97316',
    lift: [-0.06, 0.02, 0.09], // cyan-teal shadows
    gamma: [0.03, 0.0, -0.02],
    gain: [0.1, 0.04, -0.06], // warm orange highlights
    saturation: 1.2,
    contrast: 1.24,
    warmth: 8,
    vignette: 0.24,
    cssFilterPreview: 'contrast(1.24) saturate(1.2) hue-rotate(-8deg) sepia(0.12)',
  },
  {
    id: 'preset_vivid_film',
    name: 'Fuji Natural Vivid',
    badge: 'Warna Tajam & Alami',
    description: 'Warna kaya dengan saturasi selektif pada dedaunan hijau dan langit biru, mempertahankan skin tone natural yang bersih.',
    moodMatchReason: 'Terbaik untuk vlog perjalanan, alam, pemandangan, makanan, dan video gaya hidup penuh warna.',
    colorHex1: '#10b981',
    colorHex2: '#3b82f6',
    lift: [0.0, 0.0, 0.0],
    gamma: [0.01, 0.03, 0.02],
    gain: [0.02, 0.04, 0.02],
    saturation: 1.28,
    contrast: 1.1,
    warmth: 2,
    vignette: 0.08,
    cssFilterPreview: 'saturate(1.28) contrast(1.1) brightness(1.03)',
  },
];

/**
 * Builds CSS filter string for Auto Color Correction
 */
export function buildColorCorrectionCssFilter(params: ColorCorrectionParams): string {
  // 1. Exposure & Brightness: 1.0 + (EV * 0.22)
  const brightness = (1.0 + params.exposureEV * 0.22).toFixed(3);
  
  // 2. Contrast
  const contrast = params.contrastFactor.toFixed(3);
  
  // 3. Saturation
  const saturation = params.saturationFactor.toFixed(3);

  // 4. White balance / Temperature tint using hue-rotate and sepia
  const filters: string[] = [
    `brightness(${brightness})`,
    `contrast(${contrast})`,
    `saturate(${saturation})`,
  ];

  if (params.tempCorrection !== 0) {
    if (params.tempCorrection > 0) {
      // Warm shift
      const sepiaAmt = Math.min(0.25, (params.tempCorrection / 100) * 0.4).toFixed(3);
      filters.push(`sepia(${sepiaAmt})`);
      filters.push(`hue-rotate(${-Math.round(params.tempCorrection * 0.3)}deg)`);
    } else {
      // Cool shift
      const coolHue = Math.round(params.tempCorrection * 0.4);
      filters.push(`hue-rotate(${coolHue}deg)`);
    }
  }

  return filters.join(' ');
}

/**
 * Builds combined CSS filter for both Correction and Selected Grading
 */
export function buildCombinedCssFilter(
  correction: ColorCorrectionParams,
  preset: ColorGradingPreset | null
): string {
  const baseCorrection = buildColorCorrectionCssFilter(correction);
  if (!preset) return baseCorrection;

  // Combine parameters harmoniously
  const combinedBrightness = (1.0 + correction.exposureEV * 0.18).toFixed(3);
  const combinedContrast = (correction.contrastFactor * preset.contrast).toFixed(3);
  const combinedSaturation = (correction.saturationFactor * preset.saturation).toFixed(3);

  const filters: string[] = [
    `brightness(${combinedBrightness})`,
    `contrast(${combinedContrast})`,
    `saturate(${combinedSaturation})`,
  ];

  if (preset.id === 'preset_warm_cinematic') {
    filters.push('sepia(0.18)', 'hue-rotate(-5deg)');
  } else if (preset.id === 'preset_cool_moody') {
    filters.push('sepia(0.08)', 'hue-rotate(185deg)');
  } else if (preset.id === 'preset_teal_orange') {
    filters.push('sepia(0.12)', 'hue-rotate(-8deg)');
  } else if (preset.id === 'preset_vivid_film') {
    filters.push('brightness(1.02)');
  }

  return filters.join(' ');
}

/**
 * Applies pixel-level color correction and color grading directly to Canvas ImageData
 * Used for frame export and WebAssembly/Canvas processing pipeline
 */
export function applyColorTransformsToImageData(
  imgData: ImageData,
  correction: ColorCorrectionParams,
  preset: ColorGradingPreset | null
) {
  const data = imgData.data;
  const len = data.length;

  const evFactor = Math.pow(2, correction.exposureEV);
  const contrastFactor = correction.contrastFactor * (preset ? preset.contrast : 1.0);
  const satFactor = correction.saturationFactor * (preset ? preset.saturation : 1.0);
  const tempShift = (correction.tempCorrection + (preset ? preset.warmth : 0)) * 0.8;

  // Lift, Gamma, Gain preset shifts
  const liftR = preset ? preset.lift[0] * 255 : 0;
  const liftG = preset ? preset.lift[1] * 255 : 0;
  const liftB = preset ? preset.lift[2] * 255 : 0;

  const gainR = preset ? 1.0 + preset.gain[0] : 1.0;
  const gainG = preset ? 1.0 + preset.gain[1] : 1.0;
  const gainB = preset ? 1.0 + preset.gain[2] : 1.0;

  for (let i = 0; i < len; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // 1. Exposure adjustment (linear multiply)
    r = r * evFactor;
    g = g * evFactor;
    b = b * evFactor;

    // 2. White Balance / Warmth shift
    if (tempShift !== 0) {
      r += tempShift * 0.7;
      b -= tempShift * 0.7;
    }

    // 3. Contrast adjustment around midtone 128
    r = 128 + (r - 128) * contrastFactor;
    g = 128 + (g - 128) * contrastFactor;
    b = 128 + (b - 128) * contrastFactor;

    // 4. Color Grading Lift & Gain
    r = (r + liftR) * gainR;
    g = (g + liftG) * gainG;
    b = (b + liftB) * gainB;

    // 5. Saturation adjustment
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = luma + (r - luma) * satFactor;
    g = luma + (g - luma) * satFactor;
    b = luma + (b - luma) * satFactor;

    // Clamp values to [0, 255]
    data[i] = r < 0 ? 0 : r > 255 ? 255 : r;
    data[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
    data[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
  }
}

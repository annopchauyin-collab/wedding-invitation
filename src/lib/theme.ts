import type { ThemePaletteConfig } from "./types";

export interface ThemePreset extends ThemePaletteConfig {
  label: string;
  description: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    presetId: "garden-botanical",
    label: "Garden Botanical",
    description: "เขียวเสจ งาช้าง และทองแชมเปญ โทนสวนธรรมชาติอบอุ่น",
    primaryHex: "#5C7A5E",
    backgroundHex: "#F9F6EE",
    secondaryHex: "#8C735B",
    accentHex: "#D4AF37",
  },
  {
    presetId: "dusty-rose",
    label: "Dusty Rose Romance",
    description: "ชมพูกุหลาบหม่น ครีมชมพู และโรสโกลด์ ละมุนโรแมนติก",
    primaryHex: "#9E5A63",
    backgroundHex: "#FDF8F7",
    secondaryHex: "#7D5A5A",
    accentHex: "#D4A373",
  },
  {
    presetId: "classic-navy",
    label: "Classic Navy & Gold",
    description: "กรมท่าหรูหรา ขาวงาช้าง และทองคลาสสิก เรียบโก้เป็นทางการ",
    primaryHex: "#2C3E55",
    backgroundHex: "#FAF9F5",
    secondaryHex: "#646D7A",
    accentHex: "#C9A227",
  },
  {
    presetId: "terracotta-sunset",
    label: "Terracotta Sunset",
    description: "ส้มอิฐดินเผา ทรายครีม และทองอำพัน สไตล์วินเทจฟิล์ม",
    primaryHex: "#A45A3D",
    backgroundHex: "#FBF6F0",
    secondaryHex: "#7A5544",
    accentHex: "#D49B35",
  },
  {
    presetId: "minimal-monochrome",
    label: "Minimalist Ivory",
    description: "เทาเข้มมินิมอล ขาวสะอาดตา และทองหม่น ทันสมัยเรียบง่าย",
    primaryHex: "#3D4641",
    backgroundHex: "#FAF9F7",
    secondaryHex: "#6B6B6B",
    accentHex: "#B89328",
  },
];

export interface FontOption {
  id: string;
  label: string;
  description: string;
  cssValue: string;
}

export const SANS_FONT_OPTIONS: FontOption[] = [
  {
    id: "bai-jamjuree",
    label: "Bai Jamjuree",
    description: "ทันสมัย อ่านง่าย เป็นระเบียบ (แนะนำ)",
    cssValue: "var(--font-bai-jamjuree)",
  },
  {
    id: "prompt",
    label: "Prompt",
    description: "โค้งมน ร่วมสมัย สบายตา",
    cssValue: "var(--font-prompt)",
  },
  {
    id: "noto-sans-thai",
    label: "Noto Sans Thai",
    description: "เรียบง่าย มาตรฐาน Google",
    cssValue: "var(--font-noto-sans-thai)",
  },
  {
    id: "ibm-plex-sans-thai",
    label: "IBM Plex Sans Thai",
    description: "โมเดิร์น คมชัด มีเอกลักษณ์",
    cssValue: "var(--font-ibm-plex-sans-thai)",
  },
  {
    id: "kanit",
    label: "Kanit",
    description: "โปร่ง ทันสมัย ดูเป็นกันเอง",
    cssValue: "var(--font-kanit)",
  },
  {
    id: "sarabun",
    label: "Sarabun",
    description: "เรียบหรู เป็นทางการ",
    cssValue: "var(--font-sarabun)",
  },
];

export const SERIF_FONT_OPTIONS: FontOption[] = [
  {
    id: "cormorant-noto",
    label: "Cormorant Garamond + Noto Serif Thai",
    description: "คลาสสิก หรูหรา มีเชิง (เหมาะกับงานแต่ง)",
    cssValue: "var(--font-cormorant), var(--font-noto-serif-thai)",
  },
  {
    id: "playfair-noto",
    label: "Playfair Display + Noto Serif Thai",
    description: "วินเทจ โรแมนติก โดดเด่น",
    cssValue: "var(--font-playfair), var(--font-noto-serif-thai)",
  },
  {
    id: "bai-jamjuree",
    label: "Bai Jamjuree",
    description: "โมเดิร์น มินิมอล (ใช้ฟอนต์เดียวทั้งเว็บ)",
    cssValue: "var(--font-bai-jamjuree)",
  },
  {
    id: "noto-serif-thai",
    label: "Noto Serif Thai",
    description: "หัวข้อมีเชิง อ่านชัดทั้งไทย-อังกฤษ",
    cssValue: "var(--font-noto-serif-thai)",
  },
];

export const DEFAULT_THEME_PALETTE: ThemePaletteConfig = {
  presetId: THEME_PRESETS[0].presetId,
  primaryHex: THEME_PRESETS[0].primaryHex,
  backgroundHex: THEME_PRESETS[0].backgroundHex,
  secondaryHex: THEME_PRESETS[0].secondaryHex,
  accentHex: THEME_PRESETS[0].accentHex,
  sansFont: "bai-jamjuree",
  serifFont: "cormorant-noto",
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [92, 122, 94];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  base: [number, number, number],
  target: [number, number, number],
  ratio: number
): [number, number, number] {
  return [
    Math.round(base[0] + (target[0] - base[0]) * ratio),
    Math.round(base[1] + (target[1] - base[1]) * ratio),
    Math.round(base[2] + (target[2] - base[2]) * ratio),
  ];
}

function toTriplet(rgb: [number, number, number]): string {
  return `${rgb[0]} ${rgb[1]} ${rgb[2]}`;
}

function toHex(rgb: [number, number, number]): string {
  return (
    "#" +
    rgb
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Generates CSS custom property declarations (RGB space-separated triplets)
 * compatible with Tailwind's `rgb(var(--color-...) / <alpha-value>)`.
 */
export function buildThemeCssVariables(
  theme: ThemePaletteConfig
): Record<string, string> {
  const white: [number, number, number] = [255, 255, 255];
  const dark: [number, number, number] = [18, 22, 19];

  const primary = hexToRgb(theme.primaryHex);
  const bg = hexToRgb(theme.backgroundHex);
  const secondary = hexToRgb(theme.secondaryHex);
  const accent = hexToRgb(theme.accentHex);

  const sansOption =
    SANS_FONT_OPTIONS.find((f) => f.id === theme.sansFont) ??
    SANS_FONT_OPTIONS[0];
  const serifOption =
    SERIF_FONT_OPTIONS.find((f) => f.id === theme.serifFont) ??
    SERIF_FONT_OPTIONS[0];

  return {
    // Active fonts
    "--font-sans-active": sansOption.cssValue,
    "--font-serif-active": serifOption.cssValue,

    // Ivory / background scale
    "--color-ivory-50": toTriplet(mixRgb(bg, white, 0.55)),
    "--color-ivory-100": toTriplet(bg),
    "--color-ivory-200": toTriplet(mixRgb(bg, dark, 0.05)),
    "--color-ivory-300": toTriplet(mixRgb(bg, dark, 0.12)),

    // Sage / primary scale (500 = base)
    "--color-sage-50": toTriplet(mixRgb(primary, white, 0.92)),
    "--color-sage-100": toTriplet(mixRgb(primary, white, 0.82)),
    "--color-sage-200": toTriplet(mixRgb(primary, white, 0.64)),
    "--color-sage-300": toTriplet(mixRgb(primary, white, 0.42)),
    "--color-sage-400": toTriplet(mixRgb(primary, white, 0.2)),
    "--color-sage-500": toTriplet(primary),
    "--color-sage-600": toTriplet(mixRgb(primary, dark, 0.16)),
    "--color-sage-700": toTriplet(mixRgb(primary, dark, 0.3)),
    "--color-sage-800": toTriplet(mixRgb(primary, dark, 0.46)),
    "--color-sage-900": toTriplet(mixRgb(primary, dark, 0.6)),

    // Earth / secondary scale (500 = base)
    "--color-earth-100": toTriplet(mixRgb(secondary, white, 0.85)),
    "--color-earth-200": toTriplet(mixRgb(secondary, white, 0.68)),
    "--color-earth-300": toTriplet(mixRgb(secondary, white, 0.48)),
    "--color-earth-400": toTriplet(mixRgb(secondary, white, 0.24)),
    "--color-earth-500": toTriplet(secondary),
    "--color-earth-600": toTriplet(mixRgb(secondary, dark, 0.18)),
    "--color-earth-700": toTriplet(mixRgb(secondary, dark, 0.36)),
    "--color-earth-800": toTriplet(mixRgb(secondary, dark, 0.54)),

    // Champagne / accent scale (400 = base)
    "--color-champagne-200": toTriplet(mixRgb(accent, white, 0.58)),
    "--color-champagne-300": toTriplet(mixRgb(accent, white, 0.28)),
    "--color-champagne-400": toTriplet(accent),
    "--color-champagne-500": toTriplet(mixRgb(accent, dark, 0.16)),
  };
}

export function buildThemeStyleString(theme: ThemePaletteConfig): string {
  const vars = buildThemeCssVariables(theme);
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
  return `:root { ${body} }`;
}

/**
 * Computes high-contrast hex colors derived from the active theme for Canvas/QR rendering.
 */
export function getThemeDerivedHexColors(theme: ThemePaletteConfig) {
  const white: [number, number, number] = [255, 255, 255];
  const dark: [number, number, number] = [18, 22, 19];
  const primary = hexToRgb(theme.primaryHex);
  const bg = hexToRgb(theme.backgroundHex);
  const secondary = hexToRgb(theme.secondaryHex);
  const accent = hexToRgb(theme.accentHex);

  return {
    bgLight: toHex(mixRgb(bg, white, 0.55)),
    bgMain: toHex(bg),
    bgBorder: toHex(mixRgb(bg, dark, 0.12)),
    primaryMain: toHex(primary),
    primaryDark: toHex(mixRgb(primary, dark, 0.35)),
    primaryDeep: toHex(mixRgb(primary, dark, 0.58)), // High contrast for QR modules
    secondaryDark: toHex(mixRgb(secondary, dark, 0.36)),
    secondaryMuted: toHex(mixRgb(secondary, white, 0.24)),
    accentLight: toHex(mixRgb(accent, white, 0.55)),
    accentMain: toHex(accent),
  };
}

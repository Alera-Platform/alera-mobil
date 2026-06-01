/**
 * Alera Mobil — Tasarım Sistemi
 *
 * Web paneliyle BİREBİR uyumlu tasarım dili. Web OKLCH renk uzayı kullanır;
 * React Native OKLCH desteklemediği için aynı renkler hex/rgba karşılıklarına
 * çevrilmiştir (algısal olarak eşdeğer).
 *
 * 3 katman:
 *   palette  → ham renkler (gray/brand/green/amber/red skala)
 *   light    → açık tema semantic tokenları
 *   dark     → koyu tema semantic tokenları
 *
 * Kullanım: useTheme() hook'u aktif temaya göre `colors` döndürür.
 */

/* -----------------------------------------------------------------------------
   LAYER 1 — Primitive palette (OKLCH → hex eşdeğeri)
   ----------------------------------------------------------------------------- */
const palette = {
  // Nötr (zinc-benzeri)
  gray0: '#ffffff',
  gray50: '#fafafa',
  gray100: '#f4f4f5',
  gray200: '#e4e4e7',
  gray300: '#d4d4d8',
  gray400: '#a1a1aa',
  gray500: '#71717a',
  gray600: '#52525b',
  gray700: '#3f3f46',
  gray800: '#27272a',
  gray850: '#1f1f23',
  gray900: '#18181b',
  gray950: '#101012',

  // Brand — mavi
  brand50: '#eff4ff',
  brand100: '#dbe6fe',
  brand200: '#bfd3fe',
  brand400: '#5e8cf5',
  brand500: '#3b6fe0',
  brand600: '#2f5ad1',
  brand700: '#2848ad',
  brand900: '#1e3478',

  // Semantik
  green100: '#dcfce7',
  green400: '#3dd68c',
  green500: '#22c55e',
  green600: '#16a34a',

  amber100: '#fef3c7',
  amber400: '#fbbf3c',
  amber500: '#f59e0b',
  amber600: '#d97706',

  red100: '#fee2e2',
  red400: '#f87171',
  red500: '#ef4444',
  red600: '#dc2626',
  red700: '#b91c1c',
};

/* -----------------------------------------------------------------------------
   LAYER 2 — Semantic tokenlar (tema-bağımlı)
   ----------------------------------------------------------------------------- */
export interface ThemeColors {
  // Yüzeyler
  bgCanvas: string;
  bgSurface: string;
  bgSubtle: string;
  bgHover: string;
  bgInverse: string;
  // Metin
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textDisabled: string;
  textInverse: string;
  textBrand: string;
  // Kenarlık
  borderSubtle: string;
  borderDefault: string;
  borderStrong: string;
  borderFocus: string;
  // Brand & aksen
  accent: string;
  accentHover: string;
  accentSubtle: string;
  accentFg: string;
  // Durum
  success: string;
  successSubtle: string;
  warning: string;
  warningSubtle: string;
  danger: string;
  dangerSubtle: string;
  info: string;
  infoSubtle: string;
  // Ambient glow (UI 7 eşdeğeri)
  glowA: string;
  glowB: string;
}

const lightColors: ThemeColors = {
  bgCanvas: '#f7f7f8', // yumuşak off-white (web --color-bg-canvas eşdeğeri)
  bgSurface: palette.gray0, // temiz beyaz — kartlar "yükselir"
  bgSubtle: '#f1f1f3',
  bgHover: '#ebebee',
  bgInverse: palette.gray900,

  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textTertiary: palette.gray500,
  textDisabled: palette.gray400,
  textInverse: palette.gray0,
  textBrand: palette.brand600,

  borderSubtle: palette.gray200,
  borderDefault: palette.gray300,
  borderStrong: palette.gray400,
  borderFocus: palette.brand500,

  accent: palette.brand600,
  accentHover: palette.brand700,
  accentSubtle: palette.brand50,
  accentFg: palette.gray0,

  success: palette.green600,
  successSubtle: palette.green100,
  warning: palette.amber600,
  warningSubtle: palette.amber100,
  danger: palette.red600,
  dangerSubtle: palette.red100,
  info: palette.brand600,
  infoSubtle: palette.brand50,

  glowA: 'rgba(94, 140, 245, 0.10)',
  glowB: 'rgba(150, 120, 240, 0.08)',
};

const darkColors: ThemeColors = {
  bgCanvas: palette.gray950,
  bgSurface: palette.gray900,
  bgSubtle: palette.gray850,
  bgHover: palette.gray800,
  bgInverse: palette.gray50,

  textPrimary: palette.gray50,
  textSecondary: palette.gray300,
  textTertiary: palette.gray400,
  textDisabled: palette.gray600,
  textInverse: palette.gray900,
  textBrand: palette.brand400,

  borderSubtle: palette.gray800,
  borderDefault: palette.gray700,
  borderStrong: palette.gray600,
  borderFocus: palette.brand400,

  accent: palette.brand500,
  accentHover: palette.brand400,
  accentSubtle: 'rgba(47, 90, 209, 0.22)',
  accentFg: palette.gray0,

  success: palette.green400,
  successSubtle: 'rgba(34, 197, 94, 0.18)',
  warning: palette.amber400,
  warningSubtle: 'rgba(245, 158, 11, 0.18)',
  danger: palette.red400,
  dangerSubtle: 'rgba(239, 68, 68, 0.18)',
  info: palette.brand400,
  infoSubtle: 'rgba(59, 111, 224, 0.18)',

  glowA: 'rgba(59, 90, 200, 0.22)',
  glowB: 'rgba(110, 70, 200, 0.18)',
};

/* -----------------------------------------------------------------------------
   LAYER 3 — Tema-bağımsız ölçekler
   ----------------------------------------------------------------------------- */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const typography = {
  // Boyutlar — web ile aynı ölçek
  xs: 12,
  sm: 13,
  base: 14,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  // Ağırlıklar
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export type ThemeMode = 'light' | 'dark';

export const themes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

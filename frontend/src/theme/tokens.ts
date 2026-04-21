export const colors = {
  // Primary — Deep Indigo
  primary50: '#eef2ff',
  primary100: '#e0e7ff',
  primary200: '#c7d2fe',
  primary400: '#818cf8',
  primary500: '#6366f1',
  primary600: '#4f46e5',
  primary700: '#4338ca',
  primary900: '#1e1b4b',

  // Semantic
  positive: '#10b981',
  negative: '#f43f5e',
  warning: '#f59e0b',
  info: '#38bdf8',

  // Neutral (warm grays)
  gray50: '#fafaf9',
  gray100: '#f5f5f4',
  gray200: '#e7e5e4',
  gray300: '#d6d3d1',
  gray400: '#a8a29e',
  gray500: '#78716c',
  gray600: '#57534e',
  gray700: '#44403c',
  gray800: '#292524',
  gray900: '#1c1917',

  // Surfaces
  surfaceDark: '#0f0e0e',
  surfaceDark2: '#1a1917',
  surfaceDark3: '#242220',
  surfaceLight: '#ffffff',
  surfaceLight2: '#fafaf9',
  surfaceLight3: '#f5f5f4',
} as const;

export const spacing = {
  1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24,
  8: 32, 10: 40, 12: 48, 16: 64, 20: 80,
} as const;

export const radii = {
  sm: 8, md: 12, lg: 16, xl: 24, full: 9999,
} as const;

export const fontSizes = {
  xs: 11, sm: 13, base: 15, md: 17, lg: 20,
  xl: 24, '2xl': 30, '3xl': 38, '4xl': 48,
} as const;

export const motion = {
  fast: { duration: 150 },
  normal: { duration: 220 },
  slow: { duration: 350 },
  spring: { damping: 18, stiffness: 200 },
} as const;

// Dark-mode-first theme
export const theme = {
  bg: colors.surfaceDark,
  bg2: colors.surfaceDark2,
  bg3: colors.surfaceDark3,
  text: colors.gray50,
  textMuted: colors.gray400,
  textSubtle: colors.gray500,
  border: colors.gray800,
  primary: colors.primary500,
  primaryDeep: colors.primary700,
  primarySoft: colors.primary900,
  positive: colors.positive,
  negative: colors.negative,
  warning: colors.warning,
} as const;

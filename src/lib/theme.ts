export type ThemeKey = 'primary' | 'secondary' | 'tertiary'

export interface ThemeSettings {
  primary: string
  secondary: string
  tertiary: string
}

export interface ThemeGroupMeta {
  key: ThemeKey
  label: string
  description: string
  icon: string
}

export const THEME_GROUPS: ThemeGroupMeta[] = [
  {
    key: 'primary',
    label: 'Color principal',
    description: 'Botones, menú activo, enlaces, gradientes y elementos principales de marca.',
    icon: 'palette',
  },
  {
    key: 'secondary',
    label: 'Color secundario',
    description: 'Acentos complementarios, etiquetas suaves y detalles de apoyo.',
    icon: 'colorize',
  },
  {
    key: 'tertiary',
    label: 'Color de apoyo',
    description: 'Tercer color institucional para acentos adicionales de marca.',
    icon: 'auto_awesome',
  },
]

export const DEFAULT_THEME: ThemeSettings = {
  primary: '#00288e',
  secondary: '#5b598c',
  tertiary: '#003d27',
}

const STORAGE_KEY = 'schola.theme'

type Rgb = { r: number; g: number; b: number }

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}

export function normalizeHex(value: string): string | null {
  const v = value.trim().toLowerCase()
  const m = v.match(/^#?([0-9a-f]{6})$/i)
  if (!m) return null
  return `#${m[1].toLowerCase()}`
}

function hexToRgb(hex: string): Rgb {
  const n = normalizeHex(hex) ?? '#000000'
  const int = parseInt(n.slice(1), 16)
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 }
}

function rgbToHex({ r, g, b }: Rgb): string {
  const to = (x: number) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  const p = clamp(t)
  return { r: a.r + (b.r - a.r) * p, g: a.g + (b.g - a.g) * p, b: a.b + (b.b - a.b) * p }
}

function lighten(hex: string, t: number): string {
  return rgbToHex(mix(hexToRgb(hex), { r: 255, g: 255, b: 255 }, t))
}

function darken(hex: string, t: number): string {
  return rgbToHex(mix(hexToRgb(hex), { r: 0, g: 0, b: 0 }, t))
}

function srgbToLinear(c: number): number {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a)
  const l2 = luminance(b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function onColor(bgHex: string): string {
  // Pick white or dark ink based on contrast.
  const white = '#ffffff'
  const dark = '#141b2b'
  return contrastRatio(bgHex, white) >= contrastRatio(bgHex, dark) ? white : dark
}

export function deriveThemeTokens(theme: ThemeSettings): Record<string, string> {
  const p = normalizeHex(theme.primary) ?? DEFAULT_THEME.primary
  const s = normalizeHex(theme.secondary) ?? DEFAULT_THEME.secondary
  const t = normalizeHex(theme.tertiary) ?? DEFAULT_THEME.tertiary

  const primarySoft = lighten(p, 0.88)
  const secondarySoft = lighten(s, 0.9)
  const tertiarySoft = lighten(t, 0.92)

  return {
    '--color-primary': p,
    '--color-primary-container': lighten(p, 0.18),
    '--color-primary-soft': primarySoft,
    '--color-on-primary': onColor(p),
    '--color-on-primary-soft': darken(p, 0.35),

    '--color-secondary': s,
    '--color-secondary-container': lighten(s, 0.35),
    '--color-secondary-soft': secondarySoft,
    '--color-on-secondary': onColor(s),

    '--color-tertiary': t,
    '--color-tertiary-container': lighten(t, 0.2),
    '--color-tertiary-soft': tertiarySoft,
    '--color-on-tertiary': onColor(t),

    // Brand gradient stops (used by .gradient-primary / .hero-pattern)
    '--brand-gradient-start': p,
    '--brand-gradient-mid': lighten(p, 0.18),
    '--brand-gradient-end': lighten(p, 0.32),
    '--brand-glow-a': lighten(s, 0.35),
    '--brand-glow-b': lighten(t, 0.55),
    '--brand-selection': lighten(s, 0.35),
  }
}

export function applyTheme(theme: ThemeSettings): void {
  const tokens = deriveThemeTokens(theme)
  const root = document.documentElement
  for (const [name, value] of Object.entries(tokens)) {
    root.style.setProperty(name, value)
  }
}

export function resetTheme(): void {
  const root = document.documentElement
  for (const name of Object.keys(deriveThemeTokens(DEFAULT_THEME))) {
    root.style.removeProperty(name)
  }
}

export function sanitizeTheme(input: Partial<ThemeSettings> | null | undefined): ThemeSettings {
  return {
    primary: normalizeHex(input?.primary ?? '') ?? DEFAULT_THEME.primary,
    secondary: normalizeHex(input?.secondary ?? '') ?? DEFAULT_THEME.secondary,
    tertiary: normalizeHex(input?.tertiary ?? '') ?? DEFAULT_THEME.tertiary,
  }
}

export function cacheTheme(theme: ThemeSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeTheme(theme)))
  } catch {
    // ignore storage errors
  }
}

export function readCachedTheme(): ThemeSettings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return sanitizeTheme(JSON.parse(raw) as Partial<ThemeSettings>)
  } catch {
    return null
  }
}

export function clearCachedTheme(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function loadAndApplyCachedTheme(): void {
  const cached = readCachedTheme()
  if (cached) applyTheme(cached)
}

// Reading settings: what they are, their limits, their colours, and how they become CSS.
// Pure: no React. The settings screen edits a draft of these; the reader shows the saved copy.

export type SizeKey = 'body' | 'headings' | 'intro' | 'quotes' | 'code' | 'tables'
export type Preset = 'onePage' | 'slides'

export interface Settings {
  sizes: Record<SizeKey, number>
  /** 'default' or a font id from FONTS. */
  font: string
  text: string
  page: string
  quoteBar: string
  preset: Preset
  lockRotation: boolean
}

export interface SizeSpec {
  key: SizeKey
  label: string
  min: number
  max: number
  step: number
  unit: 'px' | '%'
}

export const SIZES: SizeSpec[] = [
  { key: 'body', label: 'Body', min: 12, max: 24, step: 1, unit: 'px' },
  { key: 'headings', label: 'Headings', min: 80, max: 160, step: 5, unit: '%' },
  { key: 'intro', label: 'Intro', min: 11, max: 22, step: 1, unit: 'px' },
  { key: 'quotes', label: 'Quotes', min: 11, max: 22, step: 1, unit: 'px' },
  { key: 'code', label: 'Code', min: 11, max: 22, step: 1, unit: 'px' },
  { key: 'tables', label: 'Tables', min: 11, max: 22, step: 1, unit: 'px' },
]

export interface Swatch {
  name: string
  value: string
}

export const TEXT_COLOURS: Swatch[] = [
  { name: 'Plum', value: '#421D2B' },
  { name: 'Near-black', value: '#1F1F1F' },
  { name: 'Dark brown', value: '#4A3426' },
  { name: 'Slate', value: '#34404D' },
  { name: 'Forest', value: '#26402F' },
  { name: 'White', value: '#FFFFFF' },
  { name: 'Light grey', value: '#E6E3DC' },
  { name: 'Sand', value: '#E6D9BF' },
]

export const PAGE_COLOURS: Swatch[] = [
  { name: 'White', value: '#FFFFFF' },
  { name: 'Cream', value: '#FBF6E9' },
  { name: 'Sepia', value: '#F1E4CC' },
  { name: 'Grey', value: '#E8E8EA' },
  { name: 'Sage', value: '#E2EBDF' },
  { name: 'Dark grey', value: '#1A1B1E' },
  { name: 'Navy', value: '#1A2333' },
  { name: 'Black', value: '#000000' },
]

/** 'quiet' is not a colour of its own: a faint line in the text colour, so it suits any page. */
export const QUOTE_COLOURS: Swatch[] = [
  { name: 'Quiet', value: 'quiet' },
  { name: 'Plum', value: '#7A3B55' },
  { name: 'Slate blue', value: '#5A6FA0' },
  { name: 'Sage', value: '#86A386' },
  { name: 'Terracotta', value: '#C0674A' },
  { name: 'Ochre', value: '#C99A2E' },
  { name: 'Dusty rose', value: '#C98B95' },
  { name: 'Graphite', value: '#555555' },
]

// Defaults are the reader's look from before settings existed: sizes for a desk, a little
// smaller on a phone, and light or dark following the system.

const isPhone = () => window.matchMedia('(max-width: 640px)').matches
const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

export function defaultSizes(): Settings['sizes'] {
  return isPhone()
    ? { body: 18, headings: 100, intro: 16, quotes: 18, code: 13, tables: 15 }
    : { body: 19, headings: 100, intro: 17, quotes: 19, code: 15, tables: 16 }
}

export function defaults(): Settings {
  const dark = prefersDark()
  return {
    sizes: defaultSizes(),
    font: 'default',
    text: dark ? '#E6E3DC' : '#1F1F1F',
    page: dark ? '#1A1B1E' : '#FFFFFF',
    quoteBar: 'quiet',
    preset: 'slides',
    lockRotation: false,
  }
}

// ---------- Contrast (WCAG 2) ----------

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Below this, body text is hard to read (WCAG AA for normal text). */
export const READABLE = 4.5

export const isReadable = (text: string, page: string) => contrast(text, page) >= READABLE

export const isDark = (page: string) => luminance(page) < 0.2

/** The text colour to switch to when a new page colour makes the current one hard to read. */
export function textFor(page: string, current: string): string {
  if (isReadable(current, page)) return current
  return TEXT_COLOURS.reduce((best, c) => (contrast(c.value, page) > contrast(best.value, page) ? c : best)).value
}

// ---------- Saved copy ----------

function clamp(spec: SizeSpec, value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback
  return Math.min(spec.max, Math.max(spec.min, value))
}

/** Reads a stored value, keeping anything valid in it and filling the rest with defaults. */
export function sanitize(value: unknown): Settings {
  const v = (value && typeof value === 'object' ? value : {}) as Partial<Settings>
  const d = defaults()
  const sizes = { ...d.sizes }
  for (const spec of SIZES) sizes[spec.key] = clamp(spec, v.sizes?.[spec.key], d.sizes[spec.key])
  const pick = (list: Swatch[], c: unknown, d: string) => (list.some((s) => s.value === c) ? (c as string) : d)
  return {
    sizes,
    font: typeof v.font === 'string' ? v.font : d.font,
    text: pick(TEXT_COLOURS, v.text, d.text),
    page: pick(PAGE_COLOURS, v.page, d.page),
    quoteBar: pick(QUOTE_COLOURS, v.quoteBar, d.quoteBar),
    preset: v.preset === 'onePage' ? 'onePage' : 'slides',
    lockRotation: v.lockRotation === true,
  }
}

export const same = (a: Settings, b: Settings) => JSON.stringify(a) === JSON.stringify(b)

// ---------- CSS ----------

/** The CSS variables the reader's text uses. Set on :root for the reader and on the preview box. */
export function cssVars(s: Settings, fontFamily: string): Record<string, string> {
  const dark = isDark(s.page)
  return {
    '--size-body': `${s.sizes.body}px`,
    '--heading-scale': String(s.sizes.headings / 100),
    '--size-intro': `${s.sizes.intro}px`,
    '--size-quote': `${s.sizes.quotes}px`,
    '--size-code': `${s.sizes.code}px`,
    '--size-table': `${s.sizes.tables}px`,
    '--font-body': fontFamily,
    '--text': s.text,
    '--paper': s.page,
    '--desk': `color-mix(in srgb, ${s.page} 94%, ${s.text})`,
    '--muted': `color-mix(in srgb, ${s.text} 62%, ${s.page})`,
    '--rule': `color-mix(in srgb, ${s.text} 16%, ${s.page})`,
    '--surface': `color-mix(in srgb, ${s.text} 7%, ${s.page})`,
    '--quote-bar': s.quoteBar === 'quiet' ? `color-mix(in srgb, ${s.text} 22%, ${s.page})` : s.quoteBar,
    '--accent': dark ? '#7FC4AE' : '#2F6F5E',
    '--on-accent': dark ? '#10231D' : '#FFFFFF',
    '--paper-shadow': dark ? 'none' : '0 0 30px rgb(0 0 0 / 0.05)',
    'color-scheme': dark ? 'dark' : 'light',
  }
}

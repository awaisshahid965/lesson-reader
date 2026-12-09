// Fonts the reader can download. Files come from the Fontsource CDN, are kept in the browser's
// Cache Storage so they work offline after one download, and are registered with FontFace.

import { useSyncExternalStore } from 'react'

export interface FontSpec {
  id: string
  name: string
}

export const FONTS: FontSpec[] = [
  { id: 'lora', name: 'Lora' },
  { id: 'merriweather', name: 'Merriweather' },
  { id: 'source-serif-4', name: 'Source Serif 4' },
  { id: 'eb-garamond', name: 'EB Garamond' },
  { id: 'atkinson-hyperlegible', name: 'Atkinson Hyperlegible' },
  { id: 'inter', name: 'Inter' },
]

export const DEFAULT_FAMILY = "'Literata', Georgia, 'Times New Roman', serif"

const CACHE = 'reader-fonts-v1'
const FACES = [
  { file: 'latin-400-normal', weight: '400', style: 'normal' },
  { file: 'latin-400-italic', weight: '400', style: 'italic' },
  { file: 'latin-700-normal', weight: '600 700', style: 'normal' },
]

const urlOf = (id: string, file: string) => `https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/${file}.woff2`
const familyOf = (id: string) => `Reader ${id}`

export function fontFamily(id: string): string {
  return id === 'default' ? DEFAULT_FAMILY : `'${familyOf(id)}', ${DEFAULT_FAMILY}`
}

export type FontStatus =
  | { kind: 'missing' }
  | { kind: 'downloading'; progress: number }
  | { kind: 'failed' }
  | { kind: 'ready' }

// ---------- A tiny store, so every screen sees the same download state ----------

let statuses: Record<string, FontStatus> = Object.fromEntries(FONTS.map((f) => [f.id, { kind: 'missing' }]))
const listeners = new Set<() => void>()

function set(id: string, status: FontStatus) {
  statuses = { ...statuses, [id]: status }
  listeners.forEach((l) => l())
}

export function useFontStatuses(): Record<string, FontStatus> {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => statuses,
  )
}

// ---------- Loading ----------

const loaded = new Set<string>()

async function register(id: string, cache: Cache): Promise<boolean> {
  if (loaded.has(id)) return true
  const faces: FontFace[] = []
  for (const face of FACES) {
    const response = await cache.match(urlOf(id, face.file))
    if (!response) return false
    const font = new FontFace(familyOf(id), await response.arrayBuffer(), { weight: face.weight, style: face.style })
    faces.push(await font.load())
  }
  faces.forEach((f) => document.fonts.add(f))
  loaded.add(id)
  return true
}

/** Finds the fonts already downloaded on this device and loads them. Call once at start. */
export async function loadDownloaded(): Promise<void> {
  if (!('caches' in window)) return
  try {
    const cache = await caches.open(CACHE)
    await Promise.all(
      FONTS.map(async (f) => {
        try {
          if (await register(f.id, cache)) set(f.id, { kind: 'ready' })
        } catch {
          // A broken cached file: treat the font as not downloaded.
        }
      }),
    )
  } catch {
    // No Cache Storage (private window, blocked storage): fonts just can't be kept.
  }
}

async function fetchWithProgress(url: string, onTotal: (n: number) => void, onBytes: (n: number) => void) {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`)
  onTotal(Number(response.headers.get('content-length')) || 40_000)
  const reader = response.body.getReader()
  const chunks: Uint8Array<ArrayBuffer>[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    onBytes(value.byteLength)
  }
  return new Response(new Blob(chunks, { type: 'font/woff2' }), { headers: { 'Content-Type': 'font/woff2' } })
}

export async function download(id: string): Promise<void> {
  if (statuses[id]?.kind === 'downloading') return
  set(id, { kind: 'downloading', progress: 0 })
  try {
    const cache = await caches.open(CACHE)
    // Sizes are known only once each response starts, so progress is counted per file.
    const done = FACES.map(() => 0)
    const totals = FACES.map(() => 0)
    const report = () => {
      const fraction = FACES.reduce((sum, _, i) => sum + (totals[i] ? done[i] / totals[i] : 0), 0) / FACES.length
      set(id, { kind: 'downloading', progress: Math.min(0.99, fraction) })
    }
    const responses = await Promise.all(
      FACES.map((face, i) =>
        fetchWithProgress(
          urlOf(id, face.file),
          (n) => (totals[i] = n),
          (n) => {
            done[i] += n
            report()
          },
        ),
      ),
    )
    await Promise.all(FACES.map((face, i) => cache.put(urlOf(id, face.file), responses[i])))
    if (!(await register(id, cache))) throw new Error('not loaded')
    set(id, { kind: 'ready' })
  } catch {
    set(id, { kind: 'failed' })
  }
}

export async function remove(id: string): Promise<void> {
  try {
    const cache = await caches.open(CACHE)
    await Promise.all(FACES.map((face) => cache.delete(urlOf(id, face.file))))
  } catch {
    // Nothing to remove.
  }
  document.fonts.forEach((face) => {
    if (face.family.replace(/['"]/g, '') === familyOf(id)) document.fonts.delete(face)
  })
  loaded.delete(id)
  set(id, { kind: 'missing' })
}

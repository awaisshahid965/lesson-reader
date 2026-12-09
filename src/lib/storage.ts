// localStorage can be missing or blocked (private windows, cleared site data). The app must
// still work without it, so every read and write goes through here and never throws.

export const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Remembering is a convenience, not a requirement.
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Same as above.
    }
  },
}

export const keys = {
  place: (lesson: string) => `reader:place:${lesson}`,
  repStep: (lesson: string, step: string) => `reader:rep:${lesson}:${step}`,
}

/** A short, stable id for a piece of text (djb2). */
export function hash(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage } from '../lib/storage'
import { fontFamily, loadDownloaded, useFontStatuses } from './fonts'
import { cssVars, sanitize, type Settings } from './model'

const STORAGE_KEY = 'reader:settings'

interface SettingsState {
  saved: Settings
  /** Throws when the settings could not be stored; the saved copy is then left as it was. */
  save: (next: Settings) => void
}

function load(): Settings {
  try {
    return sanitize(JSON.parse(storage.get(STORAGE_KEY) ?? 'null'))
  } catch {
    return sanitize(null)
  }
}

const SettingsContext = createContext<SettingsState | null>(null)

/** The family to use for a font id: the chosen font once it is loaded, the default until then. */
export function useFontFamily(id: string): string {
  const statuses = useFontStatuses()
  return id !== 'default' && statuses[id]?.kind === 'ready' ? fontFamily(id) : fontFamily('default')
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(load)
  const family = useFontFamily(saved.font)

  useEffect(() => {
    loadDownloaded()
  }, [])

  // The reader's look lives on :root, so the page behind the text follows it too.
  useEffect(() => {
    const root = document.documentElement
    const vars = cssVars(saved, family)
    for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value)
  }, [saved, family])

  const save = useCallback((next: Settings) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSaved(next)
  }, [])

  const value = useMemo(() => ({ saved, save }), [saved, save])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsState {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings needs a SettingsProvider')
  return value
}

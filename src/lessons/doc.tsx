import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { storage } from '../lib/storage'

// The one lesson the reader has open: a markdown file the user picked or dropped.
// It is kept in localStorage too, so a refresh opens the same lesson again.

export interface Doc {
  /** Made from the file name, so progress in a lesson survives edits to its text. */
  slug: string
  raw: string
}

interface DocState {
  doc: Doc | null
  open: (file: File) => Promise<void>
  close: () => void
}

const STORAGE_KEY = 'reader:doc'
export const ACCEPT = '.md,.markdown,.txt,text/markdown,text/plain'

function slugOf(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '')
  return base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lesson'
}

function load(): Doc | null {
  try {
    const value = JSON.parse(storage.get(STORAGE_KEY) ?? 'null')
    return typeof value?.slug === 'string' && typeof value?.raw === 'string' ? value : null
  } catch {
    return null
  }
}

export function isLessonFile(file: File): boolean {
  return /\.(md|markdown|txt)$/i.test(file.name) || file.type === 'text/markdown' || file.type === 'text/plain'
}

const DocContext = createContext<DocState>({ doc: null, open: async () => {}, close: () => {} })

export function DocProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState<Doc | null>(load)

  const open = useCallback(async (file: File) => {
    const next = { slug: slugOf(file.name), raw: await file.text() }
    storage.set(STORAGE_KEY, JSON.stringify(next))
    setDoc(next)
  }, [])

  const close = useCallback(() => {
    storage.remove(STORAGE_KEY)
    setDoc(null)
  }, [])

  const value = useMemo(() => ({ doc, open, close }), [doc, open, close])
  return <DocContext.Provider value={value}>{children}</DocContext.Provider>
}

export const useDoc = () => useContext(DocContext)

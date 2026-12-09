import { keys, storage } from '../lib/storage'
import { pathFor } from './navigation'

/** Where a lesson opens: the place you last stopped in it, or its first screen. */
export function savedPathFor(lesson: string): string {
  return storage.get(keys.place(lesson)) ?? pathFor({ screen: 'opening', card: 0 })
}

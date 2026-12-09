// The one rule of moving through a lesson: Next always means "the next thing".
// Inside Cards it moves one card; after the last card it moves to the next screen.
// Every place in a lesson sits on one straight line, so Next and Back are just +1 and -1.

import type { Lesson } from '../lessons/parse'

export type ScreenKey = 'opening' | 'cards' | 'see' | 'catch' | 'rep' | 'keep'

export interface Place {
  screen: ScreenKey
  /** Index into lesson.cards. Always 0 on screens other than Cards. */
  card: number
}

export const SCREEN_LABEL: Record<ScreenKey, string> = {
  opening: 'Opening',
  cards: 'Cards',
  see: 'See it work',
  catch: 'The catch',
  rep: 'Your rep',
  keep: 'What to keep',
}

const SCREEN_SLUG: Record<ScreenKey, string> = {
  opening: 'opening',
  cards: 'cards',
  see: 'see-it-work',
  catch: 'the-catch',
  rep: 'your-rep',
  keep: 'what-to-keep',
}

export function screensOf(lesson: Lesson): ScreenKey[] {
  const screens: ScreenKey[] = ['opening']
  if (lesson.cards.length > 0) screens.push('cards')
  if (lesson.seeItWork) screens.push('see')
  if (lesson.theCatch) screens.push('catch')
  if (lesson.rep) screens.push('rep')
  if (lesson.keep) screens.push('keep')
  return screens
}

export function placesOf(lesson: Lesson): Place[] {
  return screensOf(lesson).flatMap((screen): Place[] =>
    screen === 'cards' ? lesson.cards.map((_, card) => ({ screen, card })) : [{ screen, card: 0 }],
  )
}

function indexOf(lesson: Lesson, place: Place): number {
  return placesOf(lesson).findIndex((p) => p.screen === place.screen && p.card === place.card)
}

export function next(lesson: Lesson, place: Place): Place | null {
  const index = indexOf(lesson, place)
  return index >= 0 ? (placesOf(lesson)[index + 1] ?? null) : null
}

export function back(lesson: Lesson, place: Place): Place | null {
  const index = indexOf(lesson, place)
  return index > 0 ? placesOf(lesson)[index - 1] : null
}

/** Turns any place, even a stale or broken one, into a real place in this lesson. */
export function normalize(lesson: Lesson, place: Partial<Place> | null): Place {
  const screens = screensOf(lesson)
  if (!place?.screen || !screens.includes(place.screen)) return { screen: 'opening', card: 0 }
  if (place.screen !== 'cards') return { screen: place.screen, card: 0 }
  const card = Math.min(Math.max(0, place.card ?? 0), lesson.cards.length - 1)
  return { screen: 'cards', card }
}

export function pathFor(place: Place): string {
  return place.screen === 'cards' ? `/cards/${place.card + 1}` : `/${SCREEN_SLUG[place.screen]}`
}

export function placeFromUrl(screenSlug?: string, cardNumber?: string): Partial<Place> | null {
  const screen = (Object.keys(SCREEN_SLUG) as ScreenKey[]).find((key) => SCREEN_SLUG[key] === screenSlug)
  if (!screen) return null
  const card = screen === 'cards' ? Number.parseInt(cardNumber ?? '1', 10) - 1 : 0
  return { screen, card: Number.isNaN(card) ? 0 : card }
}

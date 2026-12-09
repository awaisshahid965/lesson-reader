import { describe, expect, it } from 'vitest'
import { parseLesson } from '../lessons/parse'
import { back, next, normalize, pathFor, placeFromUrl, placesOf } from './navigation'

const full = parseLesson(
  [
    '# T',
    'hook',
    '## A',
    'a',
    '## B',
    'b1',
    '',
    '---',
    '',
    'b2',
    '## See it work',
    's',
    '## The catch',
    'c',
    '## Your rep',
    'r',
    '## What to keep',
    'k',
  ].join('\n'),
)

describe('one Next for everything', () => {
  it('walks opening → every card → every screen, in order', () => {
    expect(placesOf(full).map((p) => (p.screen === 'cards' ? `card${p.card}` : p.screen))).toEqual([
      'opening',
      'card0',
      'card1',
      'card2',
      'see',
      'catch',
      'rep',
      'keep',
    ])
  })

  it('moves from the last card to See it work, and back again', () => {
    expect(next(full, { screen: 'cards', card: 2 })).toEqual({ screen: 'see', card: 0 })
    expect(back(full, { screen: 'see', card: 0 })).toEqual({ screen: 'cards', card: 2 })
  })

  it('stops at both ends', () => {
    expect(back(full, { screen: 'opening', card: 0 })).toBeNull()
    expect(next(full, { screen: 'keep', card: 0 })).toBeNull()
  })

  it('skips screens a lesson does not have', () => {
    const small = parseLesson('# T\n\n## A\n\na\n\n## Your rep\n\nr')
    expect(next(small, { screen: 'cards', card: 0 })).toEqual({ screen: 'rep', card: 0 })
  })
})

describe('places in the URL', () => {
  it('round-trips through a path, with cards counted from 1', () => {
    expect(pathFor({ screen: 'cards', card: 2 })).toBe('/cards/3')
    expect(placeFromUrl('cards', '3')).toEqual({ screen: 'cards', card: 2 })
    expect(pathFor({ screen: 'keep', card: 0 })).toBe('/what-to-keep')
    expect(placeFromUrl('what-to-keep')).toEqual({ screen: 'keep', card: 0 })
  })

  it('turns a stale or broken place into a real one', () => {
    expect(normalize(full, { screen: 'cards', card: 99 })).toEqual({ screen: 'cards', card: 2 })
    expect(normalize(full, null)).toEqual({ screen: 'opening', card: 0 })
    expect(normalize(parseLesson('# T\nhook'), { screen: 'rep', card: 0 })).toEqual({ screen: 'opening', card: 0 })
  })
})

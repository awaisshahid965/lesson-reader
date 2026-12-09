import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseLesson } from './parse'

const SPECIAL = ['see it work', 'the catch', 'your rep', 'what to keep', 'lock it in']

// Copies of real lessons, kept next to the tests so they never depend on files outside the app.
function realLesson(name: string) {
  return fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')
}

describe('parseLesson on a small lesson', () => {
  const raw = [
    '# One rented computer',
    '',
    '*Builds on the last lesson.*',
    '',
    'Saturday morning.',
    '',
    '## Doors with numbers',
    '',
    'A port is a door.',
    '',
    '## The door list',
    '',
    'Before you read on, guess.',
    '',
    '---',
    '',
    'The shutter is down.',
    '',
    '## See it work',
    '',
    '```yaml',
    '## not a heading',
    '---',
    '```',
    '',
    '## The catch',
    '',
    'The address is borrowed.',
    '',
    '## Your rep',
    '',
    '1. Launch it.',
    '',
    '**Done when:** it loads.',
    '',
    '## Lock it in',
    '',
    'Next up: keys.',
  ].join('\n')
  const lesson = parseLesson(raw)

  it('reads the opening', () => {
    expect(lesson.title).toBe('One rented computer')
    expect(lesson.buildsOn).toBe('Builds on the last lesson.')
    expect(lesson.opening).toBe('Saturday morning.')
  })

  it('cuts a section into two cards at a --- line', () => {
    expect(lesson.cards.map((c) => [c.heading, c.body, c.continued])).toEqual([
      ['Doors with numbers', 'A port is a door.', false],
      ['The door list', 'Before you read on, guess.', false],
      ['The door list', 'The shutter is down.', true],
    ])
  })

  it('never splits inside a code block', () => {
    expect(lesson.seeItWork?.body).toBe('```yaml\n## not a heading\n---\n```')
  })

  it('finds every screen, and reads "Lock it in" as What to keep', () => {
    expect(lesson.theCatch?.body).toBe('The address is borrowed.')
    expect(lesson.rep?.body).toContain('**Done when:**')
    expect(lesson.keep?.body).toBe('Next up: keys.')
  })
})

describe('parseLesson edge cases', () => {
  it('treats --- under a text line as a heading underline, not a card break', () => {
    const lesson = parseLesson('# T\n\n## A\n\nSome text\n---\nmore')
    expect(lesson.cards).toHaveLength(1)
  })

  it('does not take an italic word at the start of the hook as the Builds on line', () => {
    const lesson = parseLesson('# T\n\n*Saturday* morning, and the *shop* is open.\n')
    expect(lesson.buildsOn).toBeNull()
  })

  it('falls back to the file title when there is no # heading', () => {
    expect(parseLesson('## A\n\ntext', 'fallback').title).toBe('fallback')
  })

  it('handles a lesson with no special sections (the old books)', () => {
    const lesson = parseLesson('# T\n\n## One\n\na\n\n## Two\n\nb')
    expect(lesson.cards).toHaveLength(2)
    expect([lesson.seeItWork, lesson.theCatch, lesson.rep, lesson.keep]).toEqual([null, null, null, null])
  })
})

describe('parseLesson on the real lessons', () => {
  for (const path of [
    '01-the-two-funnels.md',
    '02-translate-dont-inflate.md',
  ]) {
    it(path, () => {
      const lesson = parseLesson(realLesson(path))
      expect(lesson.title).not.toBe('')
      expect(lesson.buildsOn).toMatch(/^Builds on/)
      expect(lesson.opening.length).toBeGreaterThan(100)
      expect(lesson.cards.length).toBeGreaterThanOrEqual(3)
      expect(lesson.cards.every((c) => !SPECIAL.includes(c.heading.toLowerCase()))).toBe(true)
      expect(lesson.seeItWork && lesson.theCatch && lesson.rep && lesson.keep).toBeTruthy()
      // Every code fence that opens in the file also closes inside the same screen.
      for (const body of [...lesson.cards.map((c) => c.body), lesson.seeItWork!.body, lesson.rep!.body]) {
        expect((body.match(/^```/gm) ?? []).length % 2).toBe(0)
      }
    })
  }
})

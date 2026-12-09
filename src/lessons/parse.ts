// Turns one lesson file into the screens the reader shows. Pure: no React, no browser.
//
//   # Title
//   *Builds on ...*            → opening (title, buildsOn, hook)
//   hook text
//   ## Any other heading       → cards (a `---` line after a blank line starts another card)
//   ## See it work             → seeItWork
//   ## The catch               → theCatch
//   ## Your rep                → rep
//   ## What to keep            → keep  ("Lock it in" is read as the same screen)

export interface Section {
  heading: string
  body: string
}

export interface Card extends Section {
  /** True for the second and later cards cut from one section by `---`. */
  continued: boolean
}

export interface Lesson {
  title: string
  buildsOn: string | null
  opening: string
  cards: Card[]
  seeItWork: Section | null
  theCatch: Section | null
  rep: Section | null
  keep: Section | null
}

type SpecialKey = 'seeItWork' | 'theCatch' | 'rep' | 'keep'

const SPECIAL: Record<string, SpecialKey> = {
  'see it work': 'seeItWork',
  'the catch': 'theCatch',
  'your rep': 'rep',
  'what to keep': 'keep',
  "here's what to keep": 'keep',
  'lock it in': 'keep',
}

const CARD_BREAK = '\u0000card-break'
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/
const THEMATIC_BREAK = /^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/
const BUILDS_ON = /^\*([^*]+)\*$|^_([^_]+)_$/

function trimBlankLines(lines: string[]): string[] {
  let start = 0
  let end = lines.length
  while (start < end && lines[start].trim() === '') start++
  while (end > start && lines[end - 1].trim() === '') end--
  return lines.slice(start, end)
}

function join(lines: string[]): string {
  return trimBlankLines(lines.map((line) => (line === CARD_BREAK ? '---' : line))).join('\n')
}

function splitCards(heading: string, lines: string[]): Card[] {
  const chunks: string[][] = [[]]
  for (const line of lines) {
    if (line === CARD_BREAK) chunks.push([])
    else chunks[chunks.length - 1].push(line)
  }
  return chunks
    .map((chunk) => trimBlankLines(chunk).join('\n'))
    .filter((body) => body !== '')
    .map((body, index) => ({ heading, body, continued: index > 0 }))
}

export function parseLesson(raw: string, fallbackTitle = ''): Lesson {
  const lines = raw.replace(/\r\n?/g, '\n').split('\n')
  let title = ''
  const before: string[] = []
  const sections: { heading: string; lines: string[] }[] = []
  let fence: { char: string; length: number } | null = null

  for (const line of lines) {
    const current = sections.length > 0 ? sections[sections.length - 1].lines : before
    const fenceMatch = FENCE.exec(line)

    if (fence) {
      const closes =
        fenceMatch !== null &&
        fenceMatch[1][0] === fence.char &&
        fenceMatch[1].length >= fence.length &&
        fenceMatch[2].trim() === ''
      if (closes) fence = null
      current.push(line)
      continue
    }
    if (fenceMatch) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length }
      current.push(line)
      continue
    }

    const h1 = /^# (.+)$/.exec(line)
    if (h1 && title === '' && sections.length === 0) {
      title = h1[1].trim()
      continue
    }
    const h2 = /^## (.+)$/.exec(line)
    if (h2) {
      sections.push({ heading: h2[1].trim(), lines: [] })
      continue
    }
    // A `---` right after a text line is a heading underline in Markdown, not a break.
    const previous = current.length > 0 ? current[current.length - 1] : ''
    if (THEMATIC_BREAK.test(line) && previous.trim() === '') {
      current.push(CARD_BREAK)
      continue
    }
    current.push(line)
  }

  const opening = trimBlankLines(before.filter((line) => line !== CARD_BREAK))
  let buildsOn: string | null = null
  const firstLine = opening[0]?.trim() ?? ''
  const buildsOnMatch = BUILDS_ON.exec(firstLine)
  if (buildsOnMatch) {
    buildsOn = (buildsOnMatch[1] ?? buildsOnMatch[2]).trim()
    opening.shift()
  }

  const lesson: Lesson = {
    title: title || fallbackTitle,
    buildsOn,
    opening: trimBlankLines(opening).join('\n'),
    cards: [],
    seeItWork: null,
    theCatch: null,
    rep: null,
    keep: null,
  }

  for (const section of sections) {
    const key = SPECIAL[section.heading.toLowerCase()]
    if (key && lesson[key] === null) {
      lesson[key] = { heading: section.heading, body: join(section.lines) }
    } else {
      lesson.cards.push(...splitCards(section.heading, section.lines))
    }
  }
  return lesson
}

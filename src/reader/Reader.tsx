import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Lesson } from '../lessons/parse'
import { Markdown } from './Markdown'
import { back, next, type Place } from './navigation'

interface Props {
  lessonSlug: string
  lesson: Lesson
  place: Place
  onGo: (place: Place) => void
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

export function Reader({ lessonSlug, lesson, place, onGo }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const forward = next(lesson, place)
  const backward = back(lesson, place)
  const goForward = forward ? () => onGo(forward) : null

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target)) return
      if (event.key === 'ArrowRight' && goForward) goForward()
      else if (event.key === 'ArrowLeft' && backward) onGo(backward)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goForward, backward, onGo])

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    el.scrollTop = 0
    if (import.meta.env.DEV && place.screen === 'cards' && el.scrollHeight > el.clientHeight + 1) {
      console.warn(`[reader] card ${place.card + 1} of ${lessonSlug} is taller than the screen`)
    }
  }, [place, lessonSlug])

  return (
    <div className="reader">
      <div className="stage" ref={stage}>
        <article className={`page prose screen-${place.screen}`} key={`${place.screen}-${place.card}`}>
          <Screen lessonSlug={lessonSlug} lesson={lesson} place={place} />
        </article>
      </div>
      <footer className="footer">
        <button type="button" className="nav-button" disabled={!backward} onClick={() => backward && onGo(backward)}>
          ← Back
        </button>
        <span className="counter" aria-live="polite">
          {place.screen === 'cards' ? `${place.card + 1} / ${lesson.cards.length}` : ''}
        </span>
        <button
          type="button"
          className="nav-button nav-next"
          disabled={!goForward}
          onClick={() => goForward?.()}
        >
          Next →
        </button>
      </footer>
    </div>
  )
}

function Screen({ lessonSlug, lesson, place }: Omit<Props, 'onGo'>) {
  switch (place.screen) {
    case 'opening':
      return (
        <>
          <h1>{lesson.title}</h1>
          {lesson.buildsOn && <p className="builds-on">{lesson.buildsOn}</p>}
          <Markdown text={lesson.opening} />
        </>
      )
    case 'cards': {
      const card = lesson.cards[place.card]
      return (
        <>
          <h2 className={card.continued ? 'is-continued' : undefined}>{card.heading}</h2>
          <Markdown text={card.body} />
        </>
      )
    }
    case 'see':
      return <Prose heading="See it work" body={lesson.seeItWork!.body} />
    case 'catch':
      return <Prose heading="The catch" body={lesson.theCatch!.body} />
    case 'rep':
      return (
        <>
          <h2>Your rep</h2>
          <Markdown text={lesson.rep!.body} checklist={{ lesson: lessonSlug }} />
        </>
      )
    case 'keep':
      return <Prose heading="What to keep" body={lesson.keep!.body} />
  }
}

function Prose({ heading, body }: { heading: string; body: string }) {
  return (
    <>
      <h2>{heading}</h2>
      <Markdown text={body} />
    </>
  )
}

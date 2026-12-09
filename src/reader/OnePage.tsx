import { Markdown } from './Markdown'

/** The "One page" preset: the whole lesson file as one scrolling page. */
export function OnePage({ lessonSlug, raw }: { lessonSlug: string; raw: string }) {
  return (
    <div className="reader">
      <div className="stage">
        <article className="page prose screen-one-page">
          <Markdown text={raw} checklist={{ lesson: lessonSlug }} />
        </article>
      </div>
    </div>
  )
}

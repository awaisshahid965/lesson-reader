import { useRef, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router'
import { ACCEPT, isLessonFile, useDoc } from '../lessons/doc'

/** The first screen: a box in the middle to drop a lesson file on, or click to pick one. */
export function DropZone() {
  const { open } = useDoc()
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const take = async (file: File | undefined) => {
    if (!file) return
    if (!isLessonFile(file)) {
      setError(`"${file.name}" isn't a lesson. Choose a Markdown file (.md).`)
      return
    }
    setError(null)
    await open(file)
    navigate('/')
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    take(event.dataTransfer.files[0])
  }

  return (
    <div className="reader">
      <div className="stage drop-stage">
        <button
          type="button"
          className={over ? 'drop-zone is-over' : 'drop-zone'}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
            <path
              d="M12 15V4m0 0L8 8m4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="drop-title">Drop a lesson here</span>
          <span className="drop-hint">or click to choose a Markdown file</span>
        </button>
        {error && (
          <p className="drop-error" role="alert">
            {error}
          </p>
        )}
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          hidden
          onChange={(event) => {
            take(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router'
import { Markdown } from '../reader/Markdown'
import { useFontFamily, useSettings } from './context'
import { FONTS, download, fontFamily, remove, useFontStatuses, type FontStatus } from './fonts'
import {
  PAGE_COLOURS,
  QUOTE_COLOURS,
  SIZES,
  TEXT_COLOURS,
  cssVars,
  defaultSizes,
  defaults,
  isReadable,
  same,
  textFor,
  type Preset,
  type Settings,
  type SizeSpec,
  type Swatch,
} from './model'
import './settings.css'

const PREVIEW = `This paragraph has **bold words** and *italic words*, set at your body size.

> A quote sits apart from the text, with a bar beside it.

Run \`npm run dev\` to start the reader.

| Setting | Value |
| --- | --- |
| Body | Your size |
| Page | Your colour |`

const isLandscape = () => window.matchMedia('(orientation: landscape)').matches

export function SettingsPage() {
  const { saved, save } = useSettings()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<Settings>(saved)
  const [saveFailed, setSaveFailed] = useState(false)
  // The layout is fixed to the way the screen was held when it opened.
  const [landscape] = useState(isLandscape)
  const leaving = useRef(false)
  const dirty = !same(draft, saved)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  )
  useBeforeUnload((event) => {
    if (dirty) event.preventDefault()
  })

  useEffect(() => {
    const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
    orientation.lock?.(landscape ? 'landscape' : 'portrait').catch(() => {
      // Most browsers allow locking only in fullscreen; the layout stays fixed either way.
    })
    return () => orientation.unlock?.()
  }, [landscape])

  const update = (patch: Partial<Settings>) => {
    setSaveFailed(false)
    setDraft((d) => ({ ...d, ...patch }))
  }

  const onSave = () => {
    try {
      save(draft)
    } catch {
      setSaveFailed(true)
      return
    }
    leaving.current = true
    navigate('/')
  }

  const family = useFontFamily(draft.font)
  const previewStyle = cssVars(draft, family) as CSSProperties

  return (
    <div className={landscape ? 'settings is-landscape' : 'settings'}>
      <header className="settings-header">
        <button type="button" className="settings-back" aria-label="Back" onClick={() => navigate('/')}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1>Reading settings</h1>
      </header>

      <div className="settings-body">
        <div className="settings-preview-wrap">
          <div className="settings-preview prose" style={previewStyle} aria-label="Preview">
            <h1>A heading</h1>
            <p className="builds-on">An italic introduction, the way a lesson opens.</p>
            <Markdown text={PREVIEW} />
          </div>
        </div>

        <div className="settings-list">
          <Section label="Text sizes">
            {SIZES.map((spec) => (
              <Stepper
                key={spec.key}
                spec={spec}
                value={draft.sizes[spec.key]}
                onChange={(v) => update({ sizes: { ...draft.sizes, [spec.key]: v } })}
              />
            ))}
            <button type="button" className="settings-link" onClick={() => update({ sizes: defaultSizes() })}>
              Reset sizes
            </button>
          </Section>

          <Section label="Font">
            <FontList value={draft.font} onChange={(font) => update({ font })} />
          </Section>

          <Section label="Colours">
            <SwatchRow
              label="Text"
              swatches={TEXT_COLOURS}
              value={draft.text}
              onChange={(text) => update({ text })}
            />
            <SwatchRow
              label="Page"
              swatches={PAGE_COLOURS}
              value={draft.page}
              onChange={(page) => update({ page, text: textFor(page, draft.text) })}
            />
            <SwatchRow
              label="Quote bar"
              swatches={QUOTE_COLOURS}
              value={draft.quoteBar}
              onChange={(quoteBar) => update({ quoteBar })}
              fill={(s) => (s.value === 'quiet' ? `color-mix(in srgb, ${draft.text} 22%, ${draft.page})` : s.value)}
            />
            {!isReadable(draft.text, draft.page) && (
              <p className="settings-warning" role="status">
                These colours may be hard to read.
              </p>
            )}
          </Section>

          <Section label="Presets">
            <Radio
              name="preset"
              value="onePage"
              current={draft.preset}
              title="One page"
              text="The whole item, scrolling."
              onChange={(preset) => update({ preset })}
            />
            <Radio
              name="preset"
              value="slides"
              current={draft.preset}
              title="Slides"
              text="One section at a time, split at ## headings."
              onChange={(preset) => update({ preset })}
            />
          </Section>

          <Section label="Rotation">
            <label className="settings-switch">
              <span>
                <span className="settings-option-title">Lock rotation while reading</span>
                <span className="settings-option-text">
                  An open item stays the way you hold the phone when it opens.
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={draft.lockRotation}
                onChange={(e) => update({ lockRotation: e.target.checked })}
              />
            </label>
          </Section>

          <div className="settings-actions">
            {saveFailed && (
              <p className="settings-warning" role="alert">
                Couldn't save your settings. Your changes are still here, so try again.
              </p>
            )}
            <button type="button" className="settings-save" disabled={!dirty} onClick={onSave}>
              {saveFailed ? 'Try again' : 'Save'}
            </button>
            <button type="button" className="settings-link" onClick={() => update(defaults())}>
              Reset to default
            </button>
          </div>
        </div>
      </div>

      {blocker.state === 'blocked' && (
        <div className="settings-dialog-backdrop">
          <div className="settings-dialog" role="alertdialog" aria-modal="true" aria-labelledby="discard-title">
            <h2 id="discard-title">Discard changes?</h2>
            <div className="settings-dialog-actions">
              <button type="button" className="settings-link" onClick={() => blocker.reset()} autoFocus>
                Keep editing
              </button>
              <button type="button" className="settings-save" onClick={() => blocker.proceed()}>
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="settings-section">
      <h2 className="settings-label">{label}</h2>
      <div className="settings-content">{children}</div>
    </section>
  )
}

function Stepper({ spec, value, onChange }: { spec: SizeSpec; value: number; onChange: (v: number) => void }) {
  const shown = `${value}${spec.unit === '%' ? '%' : ' px'}`
  return (
    <div className="settings-row">
      <span id={`size-${spec.key}`}>{spec.label}</span>
      <div className="stepper" role="group" aria-labelledby={`size-${spec.key}`}>
        <button
          type="button"
          aria-label={`Smaller ${spec.label.toLowerCase()}`}
          disabled={value <= spec.min}
          onClick={() => onChange(Math.max(spec.min, value - spec.step))}
        >
          −
        </button>
        <span className="stepper-value" aria-live="polite">
          {shown}
        </span>
        <button
          type="button"
          aria-label={`Larger ${spec.label.toLowerCase()}`}
          disabled={value >= spec.max}
          onClick={() => onChange(Math.min(spec.max, value + spec.step))}
        >
          +
        </button>
      </div>
    </div>
  )
}

function FontList({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const statuses = useFontStatuses()
  return (
    <div className="font-list" role="radiogroup" aria-label="Font">
      <FontRow id="default" name="Default serif" family={fontFamily('default')} status={{ kind: 'ready' }} value={value} onChange={onChange} />
      {FONTS.map((f) => (
        <FontRow
          key={f.id}
          id={f.id}
          name={f.name}
          family={fontFamily(f.id)}
          status={statuses[f.id]}
          value={value}
          onChange={onChange}
          removable
        />
      ))}
      <p className="settings-note">Code always stays in a monospace font.</p>
    </div>
  )
}

interface FontRowProps {
  id: string
  name: string
  family: string
  status: FontStatus
  value: string
  onChange: (id: string) => void
  removable?: boolean
}

function FontRow({ id, name, family, status, value, onChange, removable }: FontRowProps) {
  const ready = status.kind === 'ready'
  const onRemove = async () => {
    await remove(id)
    if (value === id) onChange('default')
  }
  return (
    <div className={ready ? 'font-row' : 'font-row is-missing'}>
      <label className="font-choice">
        <input type="radio" name="font" checked={value === id} disabled={!ready} onChange={() => onChange(id)} />
        <span style={ready ? { fontFamily: family } : undefined}>{name}</span>
      </label>
      {removable && (
        <span className="font-action">
          {status.kind === 'missing' && (
            <button type="button" className="settings-link" onClick={() => download(id)}>
              Download
            </button>
          )}
          {status.kind === 'downloading' && (
            <progress value={status.progress} max={1} aria-label={`Downloading ${name}`} />
          )}
          {status.kind === 'failed' && (
            <>
              <span className="settings-warning">Failed</span>
              <button type="button" className="settings-link" onClick={() => download(id)}>
                Retry
              </button>
            </>
          )}
          {ready && (
            <button type="button" className="settings-link" onClick={onRemove} aria-label={`Remove ${name}`}>
              Remove
            </button>
          )}
        </span>
      )}
    </div>
  )
}

interface SwatchRowProps {
  label: string
  swatches: Swatch[]
  value: string
  onChange: (value: string) => void
  fill?: (s: Swatch) => string
}

function SwatchRow({ label, swatches, value, onChange, fill }: SwatchRowProps) {
  return (
    <div className="swatch-group">
      <span className="swatch-label" id={`swatch-${label}`}>
        {label}
      </span>
      <div className="swatches" role="radiogroup" aria-labelledby={`swatch-${label}`}>
        {swatches.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={value === s.value}
            aria-label={s.name}
            title={s.name}
            className={value === s.value ? 'swatch is-selected' : 'swatch'}
            style={{ background: fill ? fill(s) : s.value }}
            onClick={() => onChange(s.value)}
          />
        ))}
      </div>
    </div>
  )
}

interface RadioProps {
  name: string
  value: Preset
  current: Preset
  title: string
  text: string
  onChange: (v: Preset) => void
}

function Radio({ name, value, current, title, text, onChange }: RadioProps) {
  return (
    <label className="settings-radio">
      <input type="radio" name={name} checked={current === value} onChange={() => onChange(value)} />
      <span>
        <span className="settings-option-title">{title}</span>
        <span className="settings-option-text">{text}</span>
      </span>
    </label>
  )
}

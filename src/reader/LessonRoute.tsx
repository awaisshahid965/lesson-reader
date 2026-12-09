import { useCallback, useEffect, useMemo } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { useDoc } from '../lessons/doc'
import { parseLesson } from '../lessons/parse'
import { keys, storage } from '../lib/storage'
import { useSettings } from '../settings/context'
import { normalize, pathFor, placeFromUrl, type Place } from './navigation'
import { OnePage } from './OnePage'
import { Reader } from './Reader'
import { useRotationLock } from './rotation'

export function LessonRoute() {
  const params = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { doc } = useDoc()
  const { saved } = useSettings()
  useRotationLock(saved.lockRotation && doc !== null)
  const slug = doc?.slug

  const lesson = useMemo(() => (doc ? parseLesson(doc.raw, doc.slug) : null), [doc])
  const place = lesson ? normalize(lesson, placeFromUrl(params.screen, params.card)) : null
  const canonical = place ? pathFor(place) : null
  const onCanonical = canonical !== null && canonical === location.pathname

  useEffect(() => {
    if (onCanonical && slug && canonical) storage.set(keys.place(slug), canonical)
  }, [onCanonical, slug, canonical])

  const go = useCallback((to: Place) => navigate(pathFor(to)), [navigate])

  if (!doc || !lesson || !place) return <Navigate replace to="/" />
  if (saved.preset === 'onePage') return <OnePage lessonSlug={doc.slug} raw={doc.raw} />
  if (!onCanonical) return <Navigate replace to={canonical!} />

  return <Reader lessonSlug={doc.slug} lesson={lesson} place={place} onGo={go} />
}

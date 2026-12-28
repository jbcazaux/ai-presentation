import { useSyncExternalStore } from 'react'

/** A slide, and which of its screens when it is split into several. Both start at 1. */
export interface Position {
  slide: number
  screen: number
}

export type Route =
  | { view: 'slides' | 'notes'; position: Position }
  | { view: 'exercise'; slug: string | undefined }

/** Addresses: #/slides/2/1, #/notes/2/1 and #/exercise/5-search-by-meaning */
export function parseRoute(hash: string): Route {
  const [view, first, second] = hash.replace(/^#\/?/, '').split('/')
  if (view === 'exercise') return { view, slug: first || undefined }
  return {
    view: view === 'notes' ? 'notes' : 'slides',
    position: { slide: Number(first) || 1, screen: Number(second) || 1 },
  }
}

const toHash = (view: 'slides' | 'notes', { slide, screen }: Position) =>
  `#/${view}/${slide}/${screen}`

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useRoute = () =>
  parseRoute(useSyncExternalStore(subscribe, () => window.location.hash))

/** Keeps the slides and the speaker notes, each in its own window, on the same slide. */
const channel = new BroadcastChannel('ai-course-position')

channel.onmessage = (event: MessageEvent<Position>) => {
  const route = parseRoute(window.location.hash)
  if (route.view !== 'exercise') window.location.replace(toHash(route.view, event.data))
}

export function goTo(position: Position) {
  const { view } = parseRoute(window.location.hash)
  window.location.hash = toHash(view === 'notes' ? 'notes' : 'slides', position)
  channel.postMessage(position)
}

export function openNotes(position: Position) {
  window.open(toHash('notes', position), 'speaker-notes', 'width=1000,height=720')
}

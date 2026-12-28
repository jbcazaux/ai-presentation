import type { Step } from '../notion/documents.ts'
import type { Tone } from '../views/tone.ts'

export interface Phase {
  title: string
  tone: Tone
  /** The step that starts this phase. */
  firstStep: string
}

export const phases: Phase[] = [
  { title: 'Get ready', tone: 'brand', firstStep: 'exercise-build-your-first-rag' },
  { title: 'Prepare the documents', tone: 'warning', firstStep: '2-create-the-database' },
  { title: 'Answer questions', tone: 'information', firstStep: '5-search-by-meaning' },
  { title: 'Improve it', tone: 'success', firstStep: '8-measure' },
]

/** The phase of each step, in the same order. */
export function toPhases(steps: Step[]): Phase[] {
  let current = phases[0]
  return steps.map((step) => {
    current = phases.find((phase) => phase.firstStep === step.slug) ?? current
    return current
  })
}

/** "5. Search by meaning" has a number, "Meet Ollama" doesn't. */
export function splitNumber(title: string): { number?: string; name: string } {
  const match = /^(\d+)\. (.*)$/.exec(title)
  return match ? { number: match[1], name: match[2] } : { name: title }
}

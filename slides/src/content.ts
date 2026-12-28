import ragSource from '../content/rag.md?raw'
import slidesSource from '../content/slides.md?raw'
import { parseSlides, parseSteps } from './notion/documents.ts'
import { toScreens } from './presentation/screens.ts'

export const slides = parseSlides(slidesSource)
export const screens = toScreens(slides)
export const steps = parseSteps(ragSource)

/** False on the public site: its build takes the speaker notes out. */
export const hasSpeakerNotes = slides.some((slide) => slide.notes.length > 0)

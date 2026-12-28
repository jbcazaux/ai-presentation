import type { Tone } from '../views/tone.ts'

interface Chapter {
  title: string
  firstSlide: number
  tone: Tone
}

export const chapters: Chapter[] = [
  { title: 'Warm-up', firstSlide: 1, tone: 'brand' },
  { title: 'AI basics', firstSlide: 3, tone: 'information' },
  { title: 'Agents', firstSlide: 8, tone: 'brand' },
  { title: 'Workflows', firstSlide: 11, tone: 'warning' },
  { title: 'Models and costs', firstSlide: 15, tone: 'success' },
  { title: 'RAG', firstSlide: 17, tone: 'information' },
  { title: 'To finish', firstSlide: 20, tone: 'brand' },
]

export const chapterOf = (slide: number) =>
  chapters.findLast((chapter) => chapter.firstSlide <= slide) ?? chapters[0]

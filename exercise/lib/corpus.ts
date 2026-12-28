import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.join(import.meta.dirname, '..')

export type Doc = {
  docType: 'docs' | 'spec'
  component: string
  source: string
  text: string
}

/** Reads the 53 MDX files. */
export async function readCorpus(): Promise<Doc[]> {
  const docs: Doc[] = []
  for (const [folder, docType] of [
    ['corpus/docs', 'docs'],
    ['corpus/specs', 'spec'],
  ] as const) {
    for (const file of (await readdir(path.join(ROOT, folder))).sort()) {
      const source = `${folder}/${file}`
      docs.push({
        docType,
        component: file.split('.')[0],
        source,
        text: await readFile(path.join(ROOT, source), 'utf8'),
      })
    }
  }
  return docs
}

/** Removes what only Storybook understands. Code examples are kept untouched. */
export function cleanMdx(text: string): string {
  return mapOutsideCode(text, (part) =>
    part
      .replace(/^import [\s\S]*?from '.*'$/gm, '')
      .replace(/^<(Meta|Canvas|Source|IconsGallery)\b[\s\S]*?\/>$/gm, ''),
  ).replace(/\n{3,}/g, '\n\n')
}

export type Section = { heading: string; text: string }

/** Cuts a page at its ## and ### headings, ignoring the # inside code blocks. */
export function splitOnHeadings(text: string): Section[] {
  const sections: Section[] = []
  let h2 = ''
  let current: { heading: string; lines: string[] } = { heading: '', lines: [] }
  let inCode = false

  const close = () => {
    const body = current.lines.join('\n').trim()
    if (body) sections.push({ heading: current.heading, text: body })
  }

  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('```')) inCode = !inCode
    const match = inCode ? null : /^(#{1,3}) (.+)$/.exec(line)
    if (!match) {
      current.lines.push(line)
      continue
    }
    close()
    const [, level, title] = match
    if (level === '##') h2 = title
    const heading =
      level === '#' ? '' : level === '##' ? title : `${h2} > ${title}`
    current = { heading, lines: [] }
  }
  close()
  return sections
}

/** Cuts a long text between paragraphs or list items, never inside a code block or a table. */
export function splitLongText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text]
  const parts: string[] = []
  let current = ''
  for (const block of blocks(text)) {
    if (current && current.length + block.length > maxChars) {
      parts.push(current.trim())
      current = ''
    }
    current += block
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

function blocks(text: string): string[] {
  const result: string[] = []
  let current = ''
  let inCode = false
  for (const line of text.split('\n')) {
    const startsListItem = /^(-|\d+\.) /.test(line)
    if (!inCode && current && (startsListItem || line.trim() === '')) {
      result.push(current)
      current = ''
    }
    if (line.trimStart().startsWith('```')) inCode = !inCode
    current += line + '\n'
  }
  if (current) result.push(current)
  return result
}

function mapOutsideCode(text: string, change: (part: string) => string): string {
  return text
    .split(/(^```[\s\S]*?^```$)/m)
    .map((part, index) => (index % 2 ? part : change(part)))
    .join('')
}

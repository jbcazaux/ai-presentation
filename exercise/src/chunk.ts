import {
  cleanMdx,
  readCorpus,
  splitLongText,
  splitOnHeadings,
} from '../lib/corpus.ts'

export type Chunk = {
  docType: 'docs' | 'spec'
  component: string
  heading: string
  source: string
  content: string
}

const MAX_CHARS = 3000

export async function makeChunks(): Promise<Chunk[]> {
  const chunks: Chunk[] = []
  for (const { docType, component, source, text } of await readCorpus()) {
    for (const section of splitOnHeadings(cleanMdx(text))) {
      // Approval dates and design tool IDs: true, but useless to a reader
      if (section.heading.startsWith('Workflow status')) continue

      for (const content of splitLongText(section.text, MAX_CHARS)) {
        chunks.push({
          docType,
          component,
          heading: section.heading || 'Introduction',
          source,
          content,
        })
      }
    }
  }
  return chunks
}

/** The text that is turned into a vector. */
export function textToEmbed(chunk: Chunk): string {
  // TODO step 3: return one text with the component, the heading and the content.
  // Example: "Button > Basic usage", an empty line, then the content.
  throw new Error('TODO step 3: textToEmbed, in src/chunk.ts')
}

if (import.meta.main) {
  const chunks = await makeChunks()
  const sizes = chunks.map((c) => c.content.length).sort((a, b) => a - b)
  console.log(`${chunks.length} chunks`)
  for (const docType of ['docs', 'spec']) {
    console.log(`  ${docType}: ${chunks.filter((c) => c.docType === docType).length}`)
  }
  console.log(`median ${sizes[sizes.length >> 1]} characters, longest ${sizes.at(-1)}`)

  const component = process.argv[2] ?? 'Checkbox'
  for (const chunk of chunks.filter(
    (c) => c.component === component && c.docType === 'docs',
  )) {
    console.log(`\n--------\n${textToEmbed(chunk)}`)
  }
}

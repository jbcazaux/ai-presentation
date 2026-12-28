import { parseBlocks, plainText, type Block } from './parse.ts'

export interface Slide {
  number: number
  title: string
  body: Block[]
  notes: Block[]
}

export interface Step {
  slug: string
  title: string
  body: Block[]
}

export const isSpeakerNotes = (block: Block) =>
  block.type === 'toggle' && block.summary.startsWith('Speaker notes')

function splitAtDividers(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]]
  for (const block of blocks) {
    if (block.type === 'divider') parts.push([])
    else parts.at(-1)!.push(block)
  }
  return parts.filter((part) => part.length > 0)
}

/** One slide per "## N. Title", with its speaker notes kept apart. */
export function parseSlides(source: string): Slide[] {
  return splitAtDividers(parseBlocks(source)).map(([first, ...rest]) => {
    const heading = first.type === 'heading' && /^(\d+)\. (.*)$/.exec(first.text)
    if (!heading) throw new Error(`A slide must start with "## N. Title": ${JSON.stringify(first)}`)
    return {
      number: Number(heading[1]),
      title: plainText(heading[2]),
      body: rest.filter((block) => !isSpeakerNotes(block)),
      notes: rest.flatMap((block) =>
        block.type === 'toggle' && isSpeakerNotes(block) ? block.blocks : [],
      ),
    }
  })
}

/** One step per part of the exercise. Speaker notes stay where they are in the text. */
export function parseSteps(source: string): Step[] {
  return splitAtDividers(parseBlocks(source)).map(([first, ...body]) => {
    if (first.type !== 'heading') {
      throw new Error(`A step must start with a heading: ${JSON.stringify(first)}`)
    }
    const title = plainText(first.text)
    const slug = title
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    return { slug, title, body }
  })
}

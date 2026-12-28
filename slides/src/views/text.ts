import { plainText, type Block } from '../notion/parse.ts'

export type ListBlock = Extract<Block, { type: 'list' }>
export type TableBlock = Extract<Block, { type: 'table' }>

/** Splits "<b>Tools:</b> what the agent can do" into its name and its description. */
export function splitLead(text: string): { lead?: string; rest: string } {
  const match = /^<b>([\s\S]*?)<\/b>\s*([\s\S]*)$/.exec(text)
  return match ? { lead: match[1].replace(/[:,]$/, ''), rest: match[2] } : { rest: text }
}

/** Text that follows a title starts with a capital. Code keeps its own spelling. */
export const capitalize = (text: string) => text.replace(/^[a-z]/, (letter) => letter.toUpperCase())

/** "Claude Code, Codex, opencode" gives three names. */
export const splitNames = (text: string) =>
  plainText(text)
    .split(', ')
    .map((name) => name.trim())

/** The text of a list item, and the blocks nested under it. */
export function readItem([first, ...nested]: Block[]) {
  return { text: first?.type === 'paragraph' ? first.text : '', nested }
}

export interface Section {
  title?: string
  text?: string
  blocks: Block[]
}

/** Groups each subtitle with the lists or tables that follow it. */
export function toSections(blocks: Block[]): Section[] {
  const sections: Section[] = []
  blocks.forEach((block, index) => {
    const next = blocks[index + 1]
    const last = sections.at(-1)
    if (block.type === 'heading') {
      sections.push({ title: block.text, blocks: [] })
    } else if (block.type === 'paragraph' && (next?.type === 'list' || next?.type === 'table')) {
      const { lead, rest } = splitLead(block.text)
      sections.push({ title: lead, text: rest || undefined, blocks: [] })
    } else if (last && block.type !== 'callout') {
      last.blocks.push(block)
    } else {
      sections.push({ blocks: [block] })
    }
  })
  return sections
}

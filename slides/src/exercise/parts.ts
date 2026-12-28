import type { Block } from '../notion/parse.ts'
import { readItem, splitLead, type ListBlock, type TableBlock } from '../views/text.ts'

/** The parts of a step that have their own look. Everything else is plain text. */
export type Part =
  | { type: 'text'; blocks: Block[] }
  | { type: 'task' | 'check'; title: string; text: string; blocks: Block[] }
  | { type: 'cards'; list: ListBlock }
  | { type: 'compare'; table: TableBlock }

const isHelp = (block: Block | undefined) =>
  block?.type === 'toggle' && (block.summary === 'Hint' || block.summary === 'Solution')

/** Where the blocks that belong to the paragraph at `start` end. */
function endOf(blocks: Block[], start: number, title: string): number | undefined {
  let end = start + 1
  if (title === 'Check') {
    while (blocks[end]?.type === 'code' || blocks[end]?.type === 'quote') end++
    return end
  }
  // What people do by themselves is always followed by a hint or a solution.
  while (blocks[end]?.type === 'list') end++
  if (!isHelp(blocks[end])) return undefined
  while (isHelp(blocks[end])) end++
  return end
}

/** Four ideas or more that each have a name, such as "Size: a model can only read..." */
const isListOfNames = (block: Block): block is ListBlock =>
  block.type === 'list' &&
  block.items.length >= 4 &&
  block.items.every((item) => splitLead(readItem(item).text).lead)

export function toParts(blocks: Block[]): Part[] {
  const parts: Part[] = []
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index]

    if (block.type === 'paragraph') {
      const { lead, rest } = splitLead(block.text)
      const title = lead?.replace(/\.$/, '')
      const end = title && endOf(blocks, index, title)
      if (title && end) {
        const type = title === 'Check' ? 'check' : 'task'
        parts.push({ type, title, text: rest, blocks: blocks.slice(index + 1, end) })
        index = end - 1
        continue
      }
    }
    if (isListOfNames(block)) {
      parts.push({ type: 'cards', list: block })
      continue
    }
    if (block.type === 'table' && block.headerColumn) {
      parts.push({ type: 'compare', table: block })
      continue
    }

    const last = parts.at(-1)
    if (last?.type === 'text') last.blocks.push(block)
    else parts.push({ type: 'text', blocks: [block] })
  }
  return parts
}

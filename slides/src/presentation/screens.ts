import type { Slide } from '../notion/documents.ts'
import { plainText, type Block } from '../notion/parse.ts'
import type { Position } from '../route.ts'

export interface Screen extends Position {
  title: string
  /** Names of the tabs, when the slide has several screens. */
  tabs: string[]
  blocks: Block[]
  notes: Block[]
}

/**
 * Slides with too much text for one screen are cut in two tabs. The second one starts at the
 * block that begins with `start`. If that text changes in Notion, the slide is not cut.
 * Without `second`, the block where the cut is made gives its text to the tab.
 */
const TABS: Record<number, { first: string; start: string; second?: string }> = {
  2: { first: 'True or false?', start: 'Which AI name goes where?' },
  10: { first: 'The demo', start: 'Try it on your laptop' },
  15: { first: 'What they do', start: '# LiteLLM config', second: 'Configuration' },
  17: { first: 'How it works', start: 'A real example:', second: 'A real example' },
  18: { first: 'Dos and don’ts', start: 'Cut every 400 characters', second: 'A bad cut' },
  19: { first: 'Similar tools', start: 'Without an API:', second: 'Other ways' },
}

function startText(block: Block): string {
  if (block.type === 'code') return block.code
  return 'text' in block ? plainText(block.text) : ''
}

/** A heading with nothing under it is a part that isn't written yet. */
function markIfEmpty(block: Block, next: Block | undefined): Block {
  if (block.type !== 'heading') return block
  const isEmpty = !next || (next.type === 'heading' && next.level <= block.level)
  return isEmpty ? { ...block, text: `TODO: ${block.text}` } : block
}

export function toScreens(slides: Slide[]): Screen[] {
  return slides.flatMap((slide) => {
    const blocks = slide.body.map((block, index) => markIfEmpty(block, slide.body[index + 1]))
    const common = { slide: slide.number, title: slide.title, notes: slide.notes }

    const cut = TABS[slide.number]
    const start = cut ? blocks.findIndex((block) => startText(block).startsWith(cut.start)) : -1
    if (start < 1) return [{ ...common, screen: 1, tabs: [], blocks }]

    const tabs = [cut.first, cut.second ?? startText(blocks[start])]
    return [
      { ...common, screen: 1, tabs, blocks: blocks.slice(0, start) },
      { ...common, screen: 2, tabs, blocks: blocks.slice(cut.second ? start : start + 1) },
    ]
  })
}

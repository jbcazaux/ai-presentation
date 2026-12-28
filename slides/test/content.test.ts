import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { toParts } from '../src/exercise/parts.ts'
import { phases } from '../src/exercise/phases.ts'
import { parseFlow } from '../src/notion/flow.ts'
import { isSpeakerNotes, parseSlides, parseSteps } from '../src/notion/documents.ts'
import { removeSpeakerNotes } from '../src/notion/removeSpeakerNotes.ts'
import { toScreens } from '../src/presentation/screens.ts'
import { parseBlocks, parseInline, plainText, type Block } from '../src/notion/parse.ts'

const read = (name: string) =>
  readFileSync(new URL(`../content/${name}.md`, import.meta.url), 'utf8')
const slidesSource = read('slides')
const ragSource = read('rag')

const words = (text: string) => text.match(/[\p{L}\p{N}]+/gu) ?? []

/** All the words of a Notion page, without its formatting. */
const sourceWords = (source: string) =>
  words(
    source
      .split(/^\s*```.*$/m)
      .map((part, index) =>
        index % 2 === 1
          ? part
          : part
              .replace(/^\s*\d+\. /gm, ' ')
              .replace(/\]\([^)\s]+\)/g, '] ')
              .replace(
                /<\/?(?:b|i|code|toggle|callout|table|tr|td|colgroup|col|mention|p|table-of-contents)(?:\s[^>]*)?\/?>/g,
                ' ',
              ),
      )
      .join('\n'),
  ).join(' ')

function blockText(block: Block): string {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
    case 'quote':
      return plainText(block.text.replace(/^\d+\. /, ''))
    case 'code':
      return block.code
    case 'list':
      return block.items.flat().map(blockText).join('\n')
    case 'table':
      return block.rows.flat().map(plainText).join('\n')
    case 'callout':
      return block.blocks.map(blockText).join('\n')
    case 'toggle':
      return [plainText(block.summary), ...block.blocks.map(blockText)].join('\n')
    case 'divider':
      return ''
  }
}

for (const [name, source] of [
  ['slides', slidesSource],
  ['rag', ragSource],
]) {
  test(`${name}: every word of the Notion page is kept, in order`, () => {
    const parsed = words(parseBlocks(source).map(blockText).join('\n')).join(' ')
    // Headings are numbered in the text, not in a list.
    const expected = sourceWords(source.replace(/^(#+ )\d+\. /gm, '$1'))
    // Bold can stop in the middle of a word group, so compare without spaces.
    assert.equal(parsed.replaceAll(' ', ''), expected.replaceAll(' ', ''))
  })

  test(`${name}: no Notion tag is left in the text`, () => {
    const prose = (blocks: Block[]): string =>
      blocks
        .map((block) => {
          if (block.type === 'code') return ''
          if (block.type === 'list') return prose(block.items.flat())
          if (block.type === 'callout') return prose(block.blocks)
          if (block.type === 'toggle') return plainText(block.summary) + prose(block.blocks)
          return blockText(block)
        })
        .join('\n')
    const leftovers = prose(parseBlocks(source)).match(
      /<\/?(?:toggle|callout|table|tr|td|span|mention|b|i|code|details|columns?)\b[^>]*>/g,
    )
    assert.equal(leftovers, null)
  })
}

test('slides: numbered 1 to 20, each with speaker notes', () => {
  const slides = parseSlides(slidesSource)
  assert.deepEqual(
    slides.map((slide) => slide.number),
    Array.from({ length: slides.length }, (_, i) => i + 1),
  )
  assert.equal(slides.length, 20)
  for (const slide of slides) {
    assert.ok(slide.body.length > 0, `slide ${slide.number} is empty`)
    assert.ok(slide.notes.length > 0, `slide ${slide.number} has no notes`)
  }
})

test('slides: only a heading with nothing under it is marked TODO', () => {
  const [screen] = toScreens(
    parseSlides('## 1. Title\n\n### Written\n\nText\n\n### Group\n\n#### Detail\n\nText\n\n### Empty\n\n<p />'),
  )
  assert.deepEqual(
    screen.blocks.flatMap((block) => (block.type === 'heading' ? [block.text] : [])),
    ['Written', 'Group', 'Detail', 'TODO: Empty'],
  )
})

test('exercise: every step has its own address', () => {
  const steps = parseSteps(ragSource)
  assert.equal(new Set(steps.map((step) => step.slug)).size, steps.length)
  for (let n = 0; n <= 9; n++) {
    assert.ok(steps.some((step) => step.title.startsWith(`${n}. `)), `step ${n} is missing`)
  }
})

test('lists keep what is nested in their items', () => {
  const [list] = parseBlocks('- one\n  - two\n\n  <toggle>\n  Title\n\n  ```bash\n  ls\n  ```\n  </toggle>\n- three')
  assert.ok(list.type === 'list')
  assert.equal(list.items.length, 2)
  assert.deepEqual(
    list.items[0].map((block) => block.type),
    ['paragraph', 'list', 'toggle'],
  )
})

test('inline code can contain angle brackets', () => {
  assert.deepEqual(parseInline('a <code><=></code> b \\$5'), [
    'a ',
    { type: 'code', text: '<=>' },
    ' b $5',
  ])
})

test('the diagram of the exercise has two groups, linked by Postgres', () => {
  const diagram = parseBlocks(ragSource).find((b) => b.type === 'code' && b.lang === 'mermaid')
  assert.ok(diagram?.type === 'code')
  const [once, each] = parseFlow(diagram.code)
  assert.deepEqual(
    once.nodes.map((node) => node.label),
    ['53 pages', '663 chunks', 'Embedding model', 'Postgres'],
  )
  assert.equal(each.nodes.find((node) => node.label === 'Search')?.uses, 'Postgres')
})

test('rag: every phase starts at a step that exists', () => {
  const slugs = parseSteps(ragSource).map((step) => step.slug)
  for (const phase of phases) assert.ok(slugs.includes(phase.firstStep), phase.firstStep)
})

test('rag: the parts of a step keep all its blocks, in order', () => {
  for (const { title, body } of parseSteps(ragSource)) {
    const parts = toParts(body).flatMap((part): string[] => {
      if (part.type === 'cards') return [blockText(part.list)]
      if (part.type === 'compare') return [blockText(part.table)]
      const start = part.type === 'text' ? [] : [part.title, plainText(part.text)]
      return [...start, ...part.blocks.map(blockText)]
    })
    assert.deepEqual(words(parts.join(' ')), words(body.map(blockText).join(' ')), title)
  }
})

test('rag: every solution is in a "Your turn" part', () => {
  const isSolution = (block: Block) => block.type === 'toggle' && block.summary === 'Solution'
  const parts = parseSteps(ragSource).flatMap((step) => toParts(step.body))
  const tasks = parts.filter((part) => part.type === 'task' && part.blocks.some(isSolution))
  assert.equal(tasks.length, 6)
  assert.ok(!parts.some((part) => part.type === 'text' && part.blocks.some(isSolution)))
})

test('the public site has all the text except the speaker notes', () => {
  const publicSlides = removeSpeakerNotes(slidesSource)
  const publicRag = removeSpeakerNotes(ragSource)
  assert.doesNotMatch(publicSlides + publicRag, /Speaker notes/)
  assert.deepEqual(
    parseSlides(publicSlides),
    parseSlides(slidesSource).map((slide) => ({ ...slide, notes: [] })),
  )
  assert.deepEqual(
    parseSteps(publicRag),
    parseSteps(ragSource).map((step) => ({
      ...step,
      body: step.body.filter((block) => !isSpeakerNotes(block)),
    })),
  )
})

import type { ReactNode } from 'react'
import type { Block } from '../notion/parse.ts'
import type { Screen } from './screens.ts'
import { CardGrid, Flow } from '../views/lists.tsx'
import { NameBoard, TrueOrFalse } from './views/Quiz.tsx'
import {
  CodeAndText,
  Costs,
  Cover,
  Definition,
  Phases,
  Projects,
  Rest,
  Sections,
} from './views/slides.tsx'
import { Answers, Compare, InputOutput, NeedsAndTools, ToolCards } from '../views/tables.tsx'
import type { ListBlock, TableBlock } from '../views/text.ts'

/** How a screen looks: its lists, its tables, or the whole screen. */
interface Design {
  list?: (block: ListBlock) => ReactNode
  table?: (block: TableBlock) => ReactNode
  all?: (blocks: Block[]) => ReactNode
}

/** By slide and screen number. Anything that isn't here uses the default look. */
const designs: Record<string, Design> = {
  '1/1': { all: (blocks) => <Cover blocks={blocks} /> },
  '2/1': { all: (blocks) => <TrueOrFalse blocks={blocks} /> },
  '2/2': { all: (blocks) => <NameBoard blocks={blocks} /> },
  '3/1': {
    table: (block) => (
      <Compare block={block} tones={['information', 'brand']} namesIn={['Tools']} />
    ),
  },
  '4/1': { list: (block) => <Flow block={block} tone="information" highlight={3} /> },
  '5/1': { table: (block) => <InputOutput block={block} /> },
  '6/1': {
    list: (block) => (
      <CardGrid
        block={block}
        columns={3}
        isFirstWide
        tones={['information', 'neutral', 'neutral', 'neutral', 'neutral']}
      />
    ),
  },
  '7/1': { list: (block) => <Flow block={block} tone="information" /> },
  '8/1': { all: (blocks) => <Definition blocks={blocks} /> },
  '9/1': {
    list: (block) => (
      <CardGrid
        block={block}
        columns={2}
        tones={['brand', 'information', 'success', 'warning']}
      />
    ),
  },
  '10/1': { list: (block) => <Flow block={block} tone="brand" /> },
  '10/2': { list: (block) => <CardGrid block={block} columns={2} isNumbered tones={['brand']} /> },
  '11/1': { all: (blocks) => <Phases blocks={blocks} /> },
  '12/1': {
    table: (block) => (
      <Compare block={block} tones={['warning', 'information']} namesIn={['Examples']} />
    ),
  },
  '13/1': { all: (blocks) => <Projects blocks={blocks} /> },
  '14/1': { table: (block) => <NeedsAndTools block={block} /> },
  '15/1': { table: (block) => <Compare block={block} tones={['success', 'information']} /> },
  '15/2': { all: (blocks) => <CodeAndText blocks={blocks} /> },
  '16/1': { all: (blocks) => <Costs blocks={blocks} /> },
  '17/1': { all: (blocks) => <Sections blocks={blocks} tones={['neutral', 'information']} /> },
  '17/2': { table: (block) => <Answers block={block} /> },
  '18/1': { table: (block) => <Compare block={block} tones={['success', 'error']} hasVerdict /> },
  '19/1': { table: (block) => <ToolCards block={block} /> },
  '19/2': { all: (blocks) => <Sections blocks={blocks} tones={['information', 'brand']} /> },
  '20/1': { list: (block) => <CardGrid block={block} columns={2} isNumbered tones={['brand']} /> },
}

export function SlideBody({ screen }: { screen: Screen }) {
  const design = designs[`${screen.slide}/${screen.screen}`] ?? {}
  return (
    <div className="slide-body">
      {design.all
        ? design.all(screen.blocks)
        : screen.blocks.map((block, index) => {
            const key = `${block.type}-${index}`
            if (block.type === 'list' && design.list) {
              return (
                <div key={key} className="view">
                  {design.list(block)}
                </div>
              )
            }
            if (block.type === 'table' && design.table) {
              return (
                <div key={key} className="view">
                  {design.table(block)}
                </div>
              )
            }
            return <Rest key={key} blocks={[block]} />
          })}
    </div>
  )
}

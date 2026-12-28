import { CheckCircleIcon, EditIcon } from '@jbcazaux/robe-ui/icons'
import { Blocks, InlineText } from '../notion/Blocks.tsx'
import { isSpeakerNotes } from '../notion/documents.ts'
import type { Block } from '../notion/parse.ts'
import { CardGrid } from '../views/lists.tsx'
import { Panel } from '../views/Panel.tsx'
import { Compare } from '../views/tables.tsx'
import { capitalize } from '../views/text.ts'
import type { Tone } from '../views/tone.ts'
import { toParts, type Part } from './parts.ts'

interface StepBodyProps {
  blocks: Block[]
  tone: Tone
  /** Heading level, in Notion, of the title above these blocks. */
  titleLevel: number
  showNotes: boolean
}

export function StepBody({ blocks, tone, titleLevel, showNotes }: StepBodyProps) {
  const visible = showNotes ? blocks : blocks.filter((block) => !isSpeakerNotes(block))

  const renderBlocks = (content: Block[]) => (
    <Blocks blocks={content} mode="page" titleLevel={titleLevel} showNotes={showNotes} />
  )

  const renderPart = (part: Part) => {
    switch (part.type) {
      case 'text':
        return renderBlocks(part.blocks)
      case 'cards':
        return (
          <CardGrid
            block={part.list}
            tones={[tone]}
            columns={2}
            isFirstWide={part.list.items.length % 2 === 1}
            isNumbered={part.list.ordered}
          />
        )
      case 'compare':
        return (
          <div className="view">
            <Compare block={part.table} tones={['success', 'error']} hasVerdict />
          </div>
        )
      case 'task':
      case 'check': {
        const isTask = part.type === 'task'
        const Icon = isTask ? EditIcon : CheckCircleIcon
        return (
          <Panel
            className={part.type}
            tone={isTask ? 'brand' : 'success'}
            title={part.title}
            icon={<Icon aria-hidden="true" aria-label="" />}
          >
            <p>
              <InlineText text={capitalize(part.text)} />
            </p>
            {part.blocks.length > 0 && renderBlocks(part.blocks)}
          </Panel>
        )
      }
    }
  }

  return (
    <div className="step-body">
      {toParts(visible).map((part, index) => (
        <div key={index} className={`part-${part.type}`}>
          {renderPart(part)}
        </div>
      ))}
    </div>
  )
}

import { Chip } from '@jbcazaux/robe-ui'
import { ChevronRightIcon } from '@jbcazaux/robe-ui/icons'
import { InlineText } from '../notion/Blocks.tsx'
import type { Tone } from './tone.ts'
import { Panel } from './Panel.tsx'
import { capitalize, readItem, splitLead, type ListBlock } from './text.ts'

/** Takes out the command that starts or ends a step, to show it on its own line. */
function splitCommand(text: string) {
  const atEnd = /^([\s\S]*):\s*<code>([^<]*)<\/code>$/.exec(text)
  if (atEnd) return { text: `${atEnd[1]}:`, command: atEnd[2] }
  const atStart = /^<code>([^<]*)<\/code>:\s*([\s\S]*)$/.exec(text)
  if (atStart) return { text: atStart[2], command: atStart[1], isFirst: true }
  return { text }
}

function StepText({ text }: { text: string }) {
  const step = splitCommand(text)
  const command = step.command && <code className="command">{step.command}</code>
  return (
    <>
      {step.isFirst && command}
      <p>
        <InlineText text={step.text} />
      </p>
      {!step.isFirst && command}
    </>
  )
}

/** Steps from left to right, with an arrow between them. */
export function Flow({
  block,
  tone = 'neutral',
  highlight,
}: {
  block: ListBlock
  tone?: Tone
  /** The step that matters most, starting at 1. */
  highlight?: number
}) {
  return (
    <ol className="flow-steps">
      {block.items.map((item, index) => {
        const { lead, rest } = splitLead(readItem(item).text)
        const isHighlighted = highlight === undefined || highlight === index + 1
        return (
          <li key={index}>
            {index > 0 && (
              <ChevronRightIcon className="flow-arrow" aria-hidden="true" aria-label="" />
            )}
            <Panel tone={isHighlighted ? tone : undefined} step={index + 1} title={lead}>
              <StepText text={lead ? capitalize(rest) : rest} />
            </Panel>
          </li>
        )
      })}
    </ol>
  )
}

/** One Card per item. The first can be wider, when it says more than the others. */
export function CardGrid({
  block,
  tones,
  columns,
  isNumbered = false,
  isFirstWide = false,
}: {
  block: ListBlock
  tones: Tone[]
  columns: 2 | 3
  isNumbered?: boolean
  isFirstWide?: boolean
}) {
  return (
    <ul
      className="card-grid"
      data-columns={columns}
      data-first-wide={isFirstWide || undefined}
    >
      {block.items.map((item, index) => {
        const { text, nested } = readItem(item)
        const { lead, rest } = splitLead(text)
        return (
          <li key={index}>
            <Panel
              tone={tones[index % tones.length]}
              step={isNumbered ? index + 1 : undefined}
              title={lead}
            >
              {rest && (
                <p>
                  <InlineText text={lead ? capitalize(rest) : rest} />
                </p>
              )}
              {nested.map(
                (child, i) =>
                  child.type === 'list' && <LabeledLines key={i} block={child} />,
              )}
            </Panel>
          </li>
        )
      })}
    </ul>
  )
}

/** "Soft: rules in the prompt", with the first word in a Chip. */
function LabeledLines({ block }: { block: ListBlock }) {
  return block.items.map((item, index) => {
    const { lead, rest } = splitLead(readItem(item).text)
    return (
      <div key={index} className="labeled-line">
        {lead && (
          <Chip type={index === 0 ? 'secondary' : 'inverse'} size="small">
            {lead}
          </Chip>
        )}
        <p>
          <InlineText text={capitalize(rest)} />
        </p>
      </div>
    )
  })
}

/** Lines of a Panel: numbered when their order matters. */
export function Lines({ block }: { block: ListBlock }) {
  const List = block.ordered ? 'ol' : 'ul'
  return (
    <List className="lines">
      {block.items.map((item, index) => (
        <li key={index}>
          {block.ordered && <span className="step-number">{index + 1}</span>}
          <span>
            <InlineText text={readItem(item).text} />
          </span>
        </li>
      ))}
    </List>
  )
}

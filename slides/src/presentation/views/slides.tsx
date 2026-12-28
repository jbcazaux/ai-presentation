import { Chip, Skeleton, Typography } from '@jbcazaux/robe-ui'
import { EditIcon } from '@jbcazaux/robe-ui/icons'
import { Blocks, InlineText } from '../../notion/Blocks.tsx'
import { plainText, type Block } from '../../notion/parse.ts'
import type { Tone } from '../../views/tone.ts'
import { Lines } from '../../views/lists.tsx'
import { Panel } from '../../views/Panel.tsx'
import { CostBars } from '../../views/tables.tsx'
import { capitalize, splitLead, splitNames, toSections, type Section } from '../../views/text.ts'

/** Blocks without a layout of their own. Nothing from Notion is ever left out. */
export function Rest({ blocks }: { blocks: Block[] }) {
  if (blocks.length === 0) return null
  return <Blocks blocks={blocks} mode="slide" titleLevel={2} showNotes={false} />
}

/** The subtitle says "models, agents and workflows": each one contains the previous one. */
export function Cover({ blocks }: { blocks: Block[] }) {
  return (
    <>
      <Rest blocks={blocks} />
      <div className="cover-art" aria-hidden="true">
        <span>Workflow</span>
        <div>
          <span>Agent</span>
          <div>
            <span>Model</span>
          </div>
        </div>
      </div>
    </>
  )
}

/** The definition, then "agent = LLM + harness" as blocks, then the examples. */
export function Definition({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => {
    if (block.type === 'quote') {
      return (
        <blockquote key={index} className="definition">
          <InlineText text={block.text} />
        </blockquote>
      )
    }
    if (block.type !== 'paragraph') return <Rest key={index} blocks={[block]} />

    const { lead, rest } = splitLead(block.text)
    const isFormula = rest.includes(' = ')
    return (
      <div key={index} className="labeled-row">
        {lead && (
          <Typography elementType="h2" scale="ui" textColor="secondary">
            <InlineText text={lead} />
          </Typography>
        )}
        {isFormula ? (
          <p className="formula">
            {rest.split(/( [=+] )/).map((part, i) =>
              /^ [=+] $/.test(part) ? (
                <span key={i}>{part}</span>
              ) : (
                <strong key={i} className={i === 0 ? 'formula-result' : undefined}>
                  {part}
                </strong>
              ),
            )}
          </p>
        ) : (
          <span className="chips">
            {splitNames(rest).map((name) => (
              <Chip key={name} type="brand" size="large">
                {name}
              </Chip>
            ))}
          </span>
        )}
      </div>
    )
  })
}

/** One column per phase, and the orchestrator under all of them. */
export function Phases({ blocks }: { blocks: Block[] }) {
  const table = blocks.find((block) => block.type === 'table')
  if (!table) return <Rest blocks={blocks} />
  const [[, agentsLabel, humanLabel], ...phases] = table.rows
  const names = phases.map(([phase]) => plainText(phase))

  // The list only repeats the names of the phases: the columns already show them.
  const isRepeated = (block: Block) =>
    block.type === 'list' &&
    block.items.every(([first]) => first.type === 'paragraph' && names.includes(first.text))
  const position = blocks.indexOf(table)
  const before = blocks.slice(0, position).filter((block) => !isRepeated(block))
  const orchestrator = blocks.slice(position + 1)

  return (
    <>
      <Rest blocks={before} />
      <ol className="phases">
        {phases.map(([phase, agents, human], index) => (
          <li key={phase}>
            <Panel tone="warning" step={index + 1} title={phase}>
              <span className="label">
                <InlineText text={agentsLabel} />
              </span>
              <span className="chips">
                {plainText(agents)
                  .split(' - ')
                  .map((agent) => (
                    <Chip key={agent} type="inverse" size="small">
                      {agent}
                    </Chip>
                  ))}
              </span>
              <span className="label">
                <InlineText text={humanLabel} />
              </span>
              <p>
                <InlineText text={human} />
              </p>
            </Panel>
          </li>
        ))}
      </ol>
      <Rest blocks={orchestrator} />
    </>
  )
}

/** One Card per project. A project that isn't written yet looks like it. */
export function Projects({ blocks }: { blocks: Block[] }) {
  return (
    <div className="card-grid" data-columns="2">
      {toSections(blocks).map((section, index) => {
        const isTodo = section.title?.startsWith('TODO: ')
        return (
          <Panel
            key={index}
            tone={isTodo ? undefined : 'warning'}
            title={section.title?.replace('TODO: ', '')}
          >
            {isTodo ? (
              <>
                <span>
                  <Chip type="warning" size="large" leadingIcon={<EditIcon aria-label="" />}>
                    TODO
                  </Chip>
                </span>
                <Skeleton fullWidth height={14} />
                <Skeleton fullWidth height={14} />
                <Skeleton width="60%" height={14} />
              </>
            ) : (
              <Rest blocks={section.blocks} />
            )}
          </Panel>
        )
      })}
    </div>
  )
}

function SectionPanel({ section, tone }: { section: Section; tone?: Tone }) {
  return (
    <Panel tone={tone} title={section.title}>
      {section.text && (
        <p>
          <InlineText text={capitalize(section.text)} />
        </p>
      )}
      {section.blocks.map((block, index) =>
        block.type === 'list' ? (
          <Lines key={index} block={block} />
        ) : block.type === 'table' ? (
          <CostBars key={index} block={block} />
        ) : (
          <Rest key={index} blocks={[block]} />
        ),
      )}
    </Panel>
  )
}

const hasTable = (section: Section) => section.blocks.some((block) => block.type === 'table')

/** Subtitles with their list, side by side. Other blocks keep their place around them. */
export function Sections({ blocks, tones }: { blocks: Block[]; tones: Tone[] }) {
  const sections = toSections(blocks)
  const panels = sections.filter((section) => section.title)
  const first = sections.indexOf(panels[0])
  const others = sections.filter((section) => !section.title)
  return (
    <>
      <Rest
        blocks={others.filter((s) => sections.indexOf(s) < first).flatMap((s) => s.blocks)}
      />
      <div className="card-grid" data-columns="2">
        {panels.map((section, index) => (
          <SectionPanel key={index} section={section} tone={tones[index % tones.length]} />
        ))}
      </div>
      <Rest
        blocks={others.filter((s) => sections.indexOf(s) > first).flatMap((s) => s.blocks)}
      />
    </>
  )
}

/** The chart takes one side, the lists that go with it the other. */
export function Costs({ blocks }: { blocks: Block[] }) {
  const sections = toSections(blocks)
  return (
    <div className="costs">
      {sections.filter(hasTable).map((section, index) => (
        <SectionPanel key={index} section={section} />
      ))}
      <div className="stack">
        {sections
          .filter((section) => !hasTable(section))
          .map((section, index) => (
            <SectionPanel key={index} section={section} tone={index === 0 ? 'neutral' : 'success'} />
          ))}
      </div>
    </div>
  )
}

/** Code on one side, what it means on the other. */
export function CodeAndText({ blocks }: { blocks: Block[] }) {
  return (
    <div className="code-and-text">
      <Rest blocks={blocks.filter((block) => block.type === 'code')} />
      <Rest blocks={blocks.filter((block) => block.type !== 'code')} />
    </div>
  )
}

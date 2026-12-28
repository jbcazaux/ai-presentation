import { Alert, Card, Disclosure, Link, Typography } from '@jbcazaux/robe-ui'
import { createContext, use, type ReactNode } from 'react'
import { CodeBlock } from './CodeBlock.tsx'
import { isSpeakerNotes } from './documents.ts'
import { Flow } from './Flow.tsx'
import { parseInline, plainText, type Block, type Inline } from './parse.ts'

interface BlocksOptions {
  /** Slides use fixed sizes, because the whole slide is zoomed to fit the screen. */
  mode: 'slide' | 'page'
  /** Heading level, in Notion, of the title above these blocks. */
  titleLevel: number
  showNotes: boolean
}

const Options = createContext<BlocksOptions>({ mode: 'page', titleLevel: 1, showNotes: true })

export function Blocks({ blocks, ...options }: BlocksOptions & { blocks: Block[] }) {
  return (
    <Options value={options}>
      <div className="blocks" data-mode={options.mode}>
        <BlockList blocks={blocks} />
      </div>
    </Options>
  )
}

function BlockList({ blocks }: { blocks: Block[] }) {
  const { showNotes } = use(Options)
  const visible = showNotes ? blocks : blocks.filter((block) => !isSpeakerNotes(block))
  return groupToggles(visible).map((item, index) => {
    if (item.type === 'toggles') return <Toggles key={index} toggles={item.toggles} />
    return <BlockView key={index} block={item} />
  })
}

type Toggle = Extract<Block, { type: 'toggle' }>
type Item = Exclude<Block, Toggle> | { type: 'toggles'; toggles: Toggle[] }

function groupToggles(blocks: Block[]): Item[] {
  const items: Item[] = []
  for (const block of blocks) {
    const last = items.at(-1)
    if (block.type !== 'toggle') items.push(block)
    else if (last?.type === 'toggles') last.toggles.push(block)
    else items.push({ type: 'toggles', toggles: [block] })
  }
  return items
}

function BlockView({ block }: { block: Item }) {
  const { mode, titleLevel } = use(Options)
  const scale = mode === 'slide' ? 'ui' : 'fluid'

  switch (block.type) {
    case 'heading': {
      const level = Math.min(Math.max(2, block.level - titleLevel + 1), 4) as 2 | 3 | 4
      return (
        <Typography
          elementType={`h${level}`}
          variant="title"
          size={level === 2 && mode === 'page' ? 'md' : 'sm'}
          scale={scale}
        >
          <InlineText text={block.text} />
        </Typography>
      )
    }
    case 'paragraph':
      return (
        <Typography elementType="p" scale={scale}>
          <InlineText text={block.text} />
        </Typography>
      )
    case 'quote':
      return (
        <blockquote>
          <InlineText text={block.text} />
        </blockquote>
      )
    case 'code':
      if (block.lang === 'mermaid') return <Flow code={block.code} />
      return <CodeBlock code={block.code} lang={block.lang} canCopy={mode === 'page'} />
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul'
      return (
        <List>
          {block.items.map(([first, ...rest], index) => (
            <li key={index}>
              {first.type === 'paragraph' && <InlineText text={first.text} />}
              {rest.length > 0 && (
                <div className="blocks">
                  <BlockList blocks={rest} />
                </div>
              )}
            </li>
          ))}
        </List>
      )
    }
    case 'table':
      return <Table headerColumn={block.headerColumn} rows={block.rows} />
    case 'callout': {
      const content = block.blocks.map((child, index) =>
        child.type === 'paragraph' ? (
          <InlineText key={index} text={child.text} />
        ) : (
          <BlockView key={index} block={child as Item} />
        ),
      )
      if (block.color === 'gray') return <Card className="note">{content}</Card>
      return (
        <Alert level={block.color === 'yellow' ? 'warning' : 'information'} content={content} />
      )
    }
    case 'toggles':
    case 'divider':
      return null
  }
}

/** Help for when something goes wrong stands out from the other toggles. */
function toggleClass(toggle: Toggle) {
  if (isSpeakerNotes(toggle)) return 'toggle speaker-notes'
  return toggle.summary.startsWith('It ') ? 'toggle tone-warning' : 'toggle'
}

function Toggles({ toggles }: { toggles: Toggle[] }) {
  const { mode } = use(Options)
  return (
    <div className="toggles">
      {toggles.map((toggle, index) => (
        <Card key={index} className={toggleClass(toggle)}>
          <Disclosure>
            <Disclosure.Header level={mode === 'slide' ? 2 : 3}>
              <InlineText text={toggle.summary} />
            </Disclosure.Header>
            <Disclosure.Panel>
              <div className="blocks">
                <BlockList blocks={toggle.blocks} />
              </div>
            </Disclosure.Panel>
          </Disclosure>
        </Card>
      ))}
    </div>
  )
}

/** A share between 0 and 1, drawn under the number that it illustrates. */
function Bar({ share }: { share: number }) {
  return (
    <span className="bar" aria-hidden="true">
      <span style={{ inlineSize: `${share * 100}%` }} />
    </span>
  )
}

const toNumber = (text: string) =>
  Number(/[\d,]+/.exec(plainText(text))?.[0].replaceAll(',', '') ?? 0)

function Table({ headerColumn, rows }: { headerColumn: boolean; rows: string[][] }) {
  const [header, ...body] = rows
  // The two kinds of numbers worth comparing at a glance: amounts of tokens, and scores (15/20).
  const tokens = header.findIndex((cell) => plainText(cell).startsWith('Tokens'))
  const mostTokens = Math.max(...body.map((row) => toNumber(row[tokens] ?? '')))

  const barOf = (cell: string, column: number) => {
    if (column === tokens) return <Bar share={toNumber(cell) / mostTokens} />
    const score = /^(\d+)\/(\d+)$/.exec(cell)
    return score && <Bar share={Number(score[1]) / Number(score[2])} />
  }
  return (
    <div className="table">
      <table>
        <thead>
          <tr>
            {header.map((cell, index) =>
              cell === '' ? (
                <td key={index} />
              ) : (
                <th key={index} scope="col">
                  <InlineText text={cell} />
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {body.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, index) =>
                headerColumn && index === 0 ? (
                  <th key={index} scope="row">
                    <InlineText text={cell} />
                  </th>
                ) : (
                  <td key={index}>
                    <InlineText text={cell} />
                    {barOf(cell, index)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function InlineText({ text }: { text: string }) {
  return renderInline(parseInline(text))
}

function renderInline(nodes: Inline[]): ReactNode[] {
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node
    switch (node.type) {
      case 'code':
        return <code key={index}>{node.text}</code>
      case 'bold':
        return <strong key={index}>{renderInline(node.children)}</strong>
      case 'italic':
        return <em key={index}>{renderInline(node.children)}</em>
      // The only page that the slides mention is the exercise.
      case 'mention':
        return (
          <Link key={index} href="#/exercise">
            {renderInline(node.children)}
          </Link>
        )
      case 'link':
        return (
          <Link key={index} href={node.href} target="_blank" rel="noreferrer">
            {renderInline(node.children)}
          </Link>
        )
    }
  })
}

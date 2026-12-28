import { Alert, Chip } from '@jbcazaux/robe-ui'
import {
  CheckCircleIcon,
  ChevronRightIcon,
  CloseIcon,
  ErrorIcon,
} from '@jbcazaux/robe-ui/icons'
import { InlineText } from '../notion/Blocks.tsx'
import { plainText } from '../notion/parse.ts'
import type { Tone } from './tone.ts'
import { Panel } from './Panel.tsx'
import { splitNames, type TableBlock } from './text.ts'

function Names({ text }: { text: string }) {
  return (
    <span className="chips">
      {splitNames(text).map((name) => (
        <Chip key={name} type="primary" size="small">
          {name}
        </Chip>
      ))}
    </span>
  )
}

/** Two or more options side by side, one color per column. */
export function Compare({
  block,
  tones,
  namesIn = [],
  hasVerdict = false,
}: {
  block: TableBlock
  tones: [Tone, Tone]
  /** Rows that hold a list of names. */
  namesIn?: string[]
  /** The first column is what to do, the second what to avoid. */
  hasVerdict?: boolean
}) {
  const [[, ...options], ...rows] = block.rows
  return (
    <table className="compare">
      <thead>
        <tr>
          <td />
          {options.map((option, index) => (
            <th key={index} scope="col" className={`tone-${tones[index]}`}>
              <span className="compare-title">
                {hasVerdict &&
                  (index === 0 ? <CheckCircleIcon aria-label="" /> : <ErrorIcon aria-label="" />)}
                <InlineText text={option} />
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row">
              <InlineText text={name} />
            </th>
            {cells.map((cell, index) => (
              <td key={index} className={`tone-${tones[index]}`}>
                {namesIn.includes(plainText(name)) ? <Names text={cell} /> : <InlineText text={cell} />}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Formats({ text }: { text: string }) {
  return (
    <span className="chips">
      {splitNames(text).map((format) => (
        <Chip
          key={format}
          type={format.toLowerCase() === 'text' ? 'neutral' : 'brand'}
          size="large"
        >
          {format}
        </Chip>
      ))}
    </span>
  )
}

/** What goes in a model and what comes out of it. */
export function InputOutput({ block }: { block: TableBlock }) {
  const [header, ...rows] = block.rows
  return (
    <table className="rows input-output">
      <thead>
        <tr>
          {header.map((name, index) => (
            <th key={index} scope="col">
              <InlineText text={name} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([type, input, output, examples]) => (
          <tr key={type}>
            <th scope="row">
              <InlineText text={type} />
            </th>
            <td>
              <Formats text={input} />
            </td>
            <td>
              <span className="output">
                <ChevronRightIcon aria-hidden="true" aria-label="" />
                <Formats text={output} />
              </span>
            </td>
            <td>
              <InlineText text={examples} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** What someone needs, and the tools for it. Names written as code become Chips. */
export function NeedsAndTools({ block }: { block: TableBlock }) {
  const [header, ...rows] = block.rows
  return (
    <table className="rows needs">
      <thead>
        <tr>
          {header.map((name, index) => (
            <th key={index} scope="col">
              <InlineText text={name} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([need, tools]) => (
          <tr key={need}>
            <th scope="row">
              <InlineText text={need} />
            </th>
            <td>
              {tools.startsWith('<code>') ? (
                <span className="chips">
                  {splitNames(tools).map((tool) => (
                    <Chip key={tool} type="warning" size="small">
                      <code>{tool}</code>
                    </Chip>
                  ))}
                </span>
              ) : (
                <InlineText text={tools} />
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** One Card per tool, with a Chip for each thing it can do (✅) or can't do (❌). */
export function ToolCards({ block }: { block: TableBlock }) {
  const [[, , ...abilities], ...tools] = block.rows
  return (
    <ul className="card-grid" data-columns="3">
      {tools.map(([name, description, ...answers]) => (
        <li key={name}>
          <Panel title={name}>
            <p>
              <InlineText text={description} />
            </p>
            <span className="chips">
              {abilities.map((ability, index) => {
                const canDo = answers[index] === '✅'
                return (
                  <Chip
                    key={ability}
                    type={canDo ? 'success' : 'error'}
                    size="small"
                    leadingIcon={
                      canDo ? <CheckCircleIcon aria-label="" /> : <CloseIcon aria-label="" />
                    }
                  >
                    {ability}
                    <span className="visually-hidden">{canDo ? ': yes' : ': no'}</span>
                  </Chip>
                )
              })}
            </span>
          </Panel>
        </li>
      ))}
    </ul>
  )
}

/** The same question, answered in a wrong way then in a right one. */
export function Answers({ block }: { block: TableBlock }) {
  const [[, , question], ...rows] = block.rows
  return (
    <div className="answers">
      {rows.map(([name, answer, verdict]) => {
        const isRight = plainText(verdict).startsWith('Yes')
        return (
          <Alert
            key={name}
            level={isRight ? 'success' : 'error'}
            title={<InlineText text={name} />}
            content={
              <span className="answer">
                <span className="answer-text">
                  <InlineText text={answer} />
                </span>
                <span>
                  <InlineText text={question} /> <InlineText text={verdict} />
                </span>
              </span>
            }
          />
        )
      })}
    </div>
  )
}

const toAmount = (text: string) => Number(/\$([\d.]+)/.exec(plainText(text))?.[1] ?? 0)

/** Horizontal bars with their value. The last row is the total. */
export function CostBars({ block }: { block: TableBlock }) {
  const [header, ...rows] = block.rows
  const phases = rows.slice(0, -1)
  const [totalName, total] = rows.at(-1)!
  const largest = Math.max(...phases.map(([, cost]) => toAmount(cost)))
  return (
    <table className="cost-bars">
      <thead className="visually-hidden">
        <tr>
          {header.map((name) => (
            <th key={name} scope="col">
              <InlineText text={name} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {phases.map(([phase, cost]) => (
          <tr key={phase}>
            <th scope="row">
              <InlineText text={phase} />
            </th>
            <td>
              <span className="cost-line">
                <span
                  className="cost-bar"
                  style={{ inlineSize: `${(toAmount(cost) / largest) * 75}%` }}
                />
                <InlineText text={cost} />
              </span>
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">
            <InlineText text={totalName} />
          </th>
          <td>
            <InlineText text={total} />
          </td>
        </tr>
      </tfoot>
    </table>
  )
}

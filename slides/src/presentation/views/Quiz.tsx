import { Alert, Button, Chip, Typography } from '@jbcazaux/robe-ui'
import { CheckCircleIcon, CloseIcon } from '@jbcazaux/robe-ui/icons'
import { useState } from 'react'
import { Blocks, InlineText } from '../../notion/Blocks.tsx'
import { plainText, type Block } from '../../notion/parse.ts'
import type { Tone } from '../../views/tone.ts'
import { Panel } from '../../views/Panel.tsx'
import { capitalize, readItem, splitLead } from '../../views/text.ts'

type Toggle = Extract<Block, { type: 'toggle' }>

const isToggle = (block: Block): block is Toggle => block.type === 'toggle'

/** "<b>False.</b> ChatGPT is an app." gives the answer, then the explanation. */
function readAnswer(toggle: Toggle) {
  const [first] = toggle.blocks
  const { lead = '', rest } = splitLead(first?.type === 'paragraph' ? first.text : '')
  return { answer: lead.replace(/\.$/, ''), explanation: rest }
}

/** Click what the room thinks: the line turns green if it is right, red if it is wrong. */
export function TrueOrFalse({ blocks }: { blocks: Block[] }) {
  return (
    <ul className="quiz">
      {blocks.filter(isToggle).map((toggle) => (
        <li key={toggle.summary}>
          <Statement toggle={toggle} />
        </li>
      ))}
    </ul>
  )
}

function Statement({ toggle }: { toggle: Toggle }) {
  const [guess, setGuess] = useState<string>()
  const { answer, explanation } = readAnswer(toggle)
  const isRight = guess === answer
  const tone = guess === undefined ? undefined : isRight ? 'success' : 'error'

  return (
    <Panel tone={tone} className="statement">
      <div>
        <Typography elementType="h2" variant="title" size="sm" scale="ui" textColor="inherit">
          <InlineText text={toggle.summary} />
        </Typography>
        <div aria-live="polite">
          {guess !== undefined && (
            <p>
              <InlineText text={explanation} />
            </p>
          )}
        </div>
      </div>
      {guess === undefined ? (
        <div className="chips">
          {['True', 'False'].map((choice) => (
            <Button key={choice} variant="secondary" onPress={() => setGuess(choice)}>
              {choice}
            </Button>
          ))}
        </div>
      ) : (
        <Chip
          type={isRight ? 'success' : 'error'}
          size="large"
          leadingIcon={isRight ? <CheckCircleIcon aria-label="" /> : <CloseIcon aria-label="" />}
        >
          {answer}
        </Chip>
      )}
    </Panel>
  )
}

const CATEGORY_TONES: Tone[] = ['neutral', 'information', 'warning', 'brand', 'success']

/** Click a name after the vote: it goes to its category. */
export function NameBoard({ blocks }: { blocks: Block[] }) {
  const [placed, setPlaced] = useState<string[]>([])
  const names = blocks.filter(isToggle).map((toggle) => ({
    name: plainText(toggle.summary).replace(/^Bonus: /, ''),
    label: plainText(toggle.summary),
    ...readAnswer(toggle),
  }))
  const list = blocks.find((block) => block.type === 'list')
  const categories = (list?.items ?? []).map((item) => splitLead(readItem(item).text))
  const others = blocks.filter((block) => !isToggle(block) && block !== list)
  const last = names.find(({ label }) => label === placed.at(-1))

  return (
    <>
      <div className="board-answer" aria-live="polite">
        {last ? (
          <Alert
            level="information"
            content={
              <>
                <strong>
                  {last.name}: {last.answer}.
                </strong>{' '}
                <InlineText text={last.explanation} />
              </>
            }
          />
        ) : (
          <Blocks blocks={others} mode="slide" titleLevel={2} showNotes={false} />
        )}
      </div>
      <div className="chips">
        {names.map(({ label }) => (
          <Button
            key={label}
            variant="secondary"
            size="small"
            isDisabled={placed.includes(label)}
            onPress={() => setPlaced([...placed, label])}
          >
            {label}
          </Button>
        ))}
      </div>
      <ul className="board">
        {categories.map(({ lead, rest }, index) => (
          <li key={index}>
            <Panel tone={CATEGORY_TONES[index]} title={lead}>
              <p>
                <InlineText text={capitalize(rest)} />
              </p>
              <span className="chips">
                {names
                  .filter(({ label, answer }) => placed.includes(label) && answer === lead)
                  .map(({ name }) => (
                    <Chip key={name} type="inverse" size="small">
                      {name}
                    </Chip>
                  ))}
              </span>
            </Panel>
          </li>
        ))}
      </ul>
    </>
  )
}

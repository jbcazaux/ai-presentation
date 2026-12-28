import { Button, Card, Typography } from '@jbcazaux/robe-ui'
import { ChevronLeftIcon, ChevronRightIcon } from '@jbcazaux/robe-ui/icons'
import { useEffect, useState } from 'react'
import { slides } from '../content.ts'
import { Blocks } from '../notion/Blocks.tsx'
import type { Position } from '../route.ts'
import { useTheme } from '../theme.ts'
import { useDeck } from './useDeck.ts'

/** The speaker's own window. It follows the slides, and can also move them. */
export function NotesView({ position }: { position: Position }) {
  useTheme()
  const { current, following, isFirst, isLast, next, previous } = useDeck(position)

  useEffect(() => {
    document.title = `Speaker notes: slide ${current.slide}`
  }, [current])

  return (
    <div className="notes">
      <header className="notes-header">
        <Typography scale="ui" textColor="secondary">
          Slide {current.slide} of {slides.length}
          {current.tabs.length > 0 && `: ${current.tabs[current.screen - 1]}`}
        </Typography>
        <Timer />
        <div className="deck-bar-group">
          <Button
            variant="secondary"
            leadingIcon={<ChevronLeftIcon aria-label="" />}
            isDisabled={isFirst}
            onPress={previous}
          >
            Previous
          </Button>
          <Button trailingIcon={<ChevronRightIcon aria-label="" />} isDisabled={isLast} onPress={next}>
            Next
          </Button>
        </div>
      </header>
      <main>
        <Typography elementType="h1" variant="title" size="md">
          {current.title}
        </Typography>
        <Blocks blocks={current.notes} mode="page" titleLevel={2} showNotes />
      </main>
      <Card className="notes-next">
        <Typography elementType="p" scale="ui" size="sm" textColor="secondary">
          Next
        </Typography>
        <Typography elementType="p" scale="ui">
          {following
            ? following.slide === current.slide
              ? following.tabs[following.screen - 1]
              : following.title
            : 'End of the presentation'}
        </Typography>
      </Card>
    </div>
  )
}

function Timer() {
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000))
  const pad = (value: number) => String(value).padStart(2, '0')
  return (
    <div className="deck-bar-group">
      <Typography variant="title" size="sm" scale="ui" className="timer">
        {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
      </Typography>
      <Button
        variant="ghost"
        size="small"
        onPress={() => {
          setStartedAt(Date.now())
          setNow(Date.now())
        }}
      >
        Restart timer
      </Button>
    </div>
  )
}

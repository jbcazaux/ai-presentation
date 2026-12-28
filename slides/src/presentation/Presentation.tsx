import { Button, Link, Slider, Switch, Tabs, Typography } from '@jbcazaux/robe-ui'
import { ChevronLeftIcon, ChevronRightIcon } from '@jbcazaux/robe-ui/icons'
import { useEffect, useState } from 'react'
import { hasSpeakerNotes, slides } from '../content.ts'
import { goTo, openNotes, type Position } from '../route.ts'
import { useTheme } from '../theme.ts'
import { chapterOf } from './chapters.ts'
import { Overview } from './Overview.tsx'
import { SlideBody } from './SlideBody.tsx'
import { useDeck } from './useDeck.ts'
import { useFitZoom } from './useFitZoom.ts'

/** The slide that introduces the exercise. */
const EXERCISE_SLIDE = 17

function toggleFullScreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen()
}

export function Presentation({ position }: { position: Position }) {
  const { theme, toggleTheme } = useTheme()
  const [isOverviewOpen, setIsOverviewOpen] = useState(false)
  const { current, isFirst, isLast, next, previous } = useDeck(position, {
    f: toggleFullScreen,
    o: () => setIsOverviewOpen(true),
    ...(hasSpeakerNotes && { n: () => openNotes(position) }),
  })

  const { slide, screen, title, tabs } = current
  const isCover = slide === 1
  const { area, frame, content } = useFitZoom(`${slide}/${screen}`)

  useEffect(() => {
    document.title = `${slide}. ${title}`
  }, [slide, title])

  return (
    <div className="deck">
      <main
        ref={area}
        className={`deck-slide tone-${chapterOf(slide).tone}`}
        data-strong={isCover || slide === slides.length || undefined}
        data-cover={isCover || undefined}
      >
        <div ref={frame}>
          <div ref={content} key={slide} className="deck-content">
            <div className="deck-title">
              <Typography
                elementType="h1"
                variant="title"
                size="lg"
                scale="ui"
                textColor="inherit"
              >
                {title}
              </Typography>
              {slide === EXERCISE_SLIDE && (
                <Link href="#/exercise" className="deck-title-link">
                  Start the exercise
                </Link>
              )}
            </div>
            {tabs.length > 0 ? (
              <Tabs
                className="deck-tabs"
                selectedKey={String(screen)}
                onSelectionChange={(key) => goTo({ slide, screen: Number(key) })}
              >
                <Tabs.TabList aria-label={title}>
                  {tabs.map((tab, index) => (
                    <Tabs.Tab key={tab} id={String(index + 1)}>
                      {tab}
                    </Tabs.Tab>
                  ))}
                </Tabs.TabList>
                <Tabs.Panel key={screen} id={String(screen)}>
                  <SlideBody screen={current} />
                </Tabs.Panel>
              </Tabs>
            ) : (
              <SlideBody screen={current} />
            )}
          </div>
        </div>
      </main>

      <footer className="deck-bar">
        <div className="deck-bar-group">
          <Button
            variant="ghost"
            size="small"
            aria-label="Previous"
            leadingIcon={<ChevronLeftIcon aria-label="" />}
            isDisabled={isFirst}
            onPress={previous}
          />
          <Slider
            className="deck-bar-slider"
            aria-label="Slide"
            color="brand"
            minValue={1}
            maxValue={slides.length}
            value={slide}
            onChange={(value) => goTo({ slide: value, screen: 1 })}
          />
          <Button
            variant="ghost"
            size="small"
            aria-label="Next"
            leadingIcon={<ChevronRightIcon aria-label="" />}
            isDisabled={isLast}
            onPress={next}
          />
          <Typography scale="ui" size="sm" textColor="secondary" aria-live="polite">
            {slide} of {slides.length}: {chapterOf(slide).title}
          </Typography>
        </div>
        <div className="deck-bar-group deck-bar-tools">
          <Button variant="ghost" size="small" onPress={() => setIsOverviewOpen(true)}>
            All slides
          </Button>
          {hasSpeakerNotes && (
            <Button variant="ghost" size="small" onPress={() => openNotes(position)}>
              Speaker notes
            </Button>
          )}
          <Button variant="ghost" size="small" onPress={toggleFullScreen}>
            Full screen
          </Button>
          <Switch isSelected={theme === 'dark'} onChange={toggleTheme}>
            Dark
          </Switch>
          <Link href="#/exercise">RAG exercise</Link>
        </div>
      </footer>

      <Overview isOpen={isOverviewOpen} onOpenChange={setIsOverviewOpen} currentSlide={slide} />
    </div>
  )
}

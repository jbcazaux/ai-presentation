import { Button, Link, Menu, Switch, Typography } from '@jbcazaux/robe-ui'
import { useEffect, useRef, useState } from 'react'
import { hasSpeakerNotes, steps } from '../content.ts'
import { InlineText } from '../notion/Blocks.tsx'
import { useTheme } from '../theme.ts'
import { phases, splitNumber, toPhases } from './phases.ts'
import { StepBody } from './StepBody.tsx'

const address = (slug: string) => `#/exercise/${slug}`

const phaseOfStep = toPhases(steps)

function StepName({ title }: { title: string }) {
  const { number, name } = splitNumber(title)
  return (
    <>
      <span className="step-number">{number}</span>
      <span>{name}</span>
    </>
  )
}

export function Exercise({ slug }: { slug: string | undefined }) {
  const { theme, toggleTheme } = useTheme()
  const [showNotes, setShowNotes] = useState(false)
  const main = useRef<HTMLElement>(null)

  const index = Math.max(
    0,
    steps.findIndex((step) => step.slug === slug),
  )
  const step = steps[index]
  const { tone } = phaseOfStep[index]
  const { number, name } = splitNumber(step.title)

  // The first sentences say what the step is for: they go with the title.
  const [first, ...others] = step.body
  const hasIntroduction = first?.type === 'paragraph'

  useEffect(() => {
    document.title = step.title
    main.current?.scrollTo(0, 0)
  }, [step])

  return (
    <div className="app-shell exercise">
      <header className="app-shell-header exercise-header">
        <Typography scale="ui" variant="title" size="sm">
          RAG exercise
        </Typography>
        <div className="exercise-tools">
          {hasSpeakerNotes && (
            <Switch isSelected={showNotes} onChange={setShowNotes}>
              Speaker notes
            </Switch>
          )}
          <Switch isSelected={theme === 'dark'} onChange={toggleTheme}>
            Dark
          </Switch>
          <Link href="#/slides/17/1">Slides</Link>
        </div>
      </header>

      <nav className="app-shell-nav app-shell-nav-wide exercise-nav" aria-label="Steps">
        {phases.map((phase) => (
          <section key={phase.title} className={`tone-${phase.tone}`}>
            <Typography elementType="h2" scale="ui" size="sm" textColor="inherit">
              {phase.title}
            </Typography>
            <ol className="app-shell-nav-list">
              {steps.map(
                (item, position) =>
                  phaseOfStep[position] === phase && (
                    <li key={item.slug} data-is-past={position < index || undefined}>
                      {item === step ? (
                        <Link aria-current="page">
                          <StepName title={item.title} />
                        </Link>
                      ) : (
                        <Link href={address(item.slug)}>
                          <StepName title={item.title} />
                        </Link>
                      )}
                    </li>
                  ),
              )}
            </ol>
          </section>
        ))}
      </nav>

      <div className="app-shell-main-frame">
        <main ref={main} className="app-shell-main">
          <div className={`app-shell-content tone-${tone}`}>
            <header className="step-title" data-strong={index === 0 || undefined}>
              <Typography elementType="h1" variant="title" size="lg" textColor="inherit">
                {number && <span className="step-number">{number}</span>}
                <span>{name}</span>
              </Typography>
              {hasIntroduction && (
                <p>
                  <InlineText text={first.text} />
                </p>
              )}
            </header>
            <StepBody
              key={step.slug}
              blocks={hasIntroduction ? others : step.body}
              tone={tone}
              titleLevel={index === 0 ? 1 : 2}
              showNotes={showNotes}
            />
            <nav className="exercise-next" aria-label="Previous and next step">
              {index > 0 && <StepLink label="Previous" index={index - 1} />}
              {index < steps.length - 1 && <StepLink label="Next" index={index + 1} />}
            </nav>
          </div>
        </main>
      </div>

      <nav className="app-shell-nav app-shell-nav-narrow" aria-label="Steps">
        <Menu.Trigger>
          <Button variant="secondary" size="small">
            All steps
          </Button>
          <Menu aria-label="Steps">
            {steps.map((item) => (
              <Menu.Item
                key={item.slug}
                id={item.slug}
                label={item.title}
                onAction={() => {
                  window.location.hash = address(item.slug)
                }}
              />
            ))}
          </Menu>
        </Menu.Trigger>
      </nav>
    </div>
  )
}

function StepLink({ label, index }: { label: 'Previous' | 'Next'; index: number }) {
  return (
    <Link
      href={address(steps[index].slug)}
      className={`step-link step-link-${label.toLowerCase()} tone-${phaseOfStep[index].tone}`}
    >
      <small>{label}</small> <span>{steps[index].title}</span>
    </Link>
  )
}

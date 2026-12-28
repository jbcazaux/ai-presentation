import { screens } from '../content.ts'
import { goTo, type Position } from '../route.ts'
import { useKeys } from './useKeys.ts'

/** The current screen and how to move, shared by the slides and the speaker notes. */
export function useDeck(position: Position, keys: Record<string, () => void> = {}) {
  const exact = screens.findIndex(
    (s) => s.slide === position.slide && s.screen === position.screen,
  )
  const index = Math.max(
    0,
    exact === -1 ? screens.findIndex((s) => s.slide === position.slide) : exact,
  )

  const show = (target: number) => {
    const { slide, screen } = screens[Math.min(Math.max(target, 0), screens.length - 1)]
    goTo({ slide, screen })
  }
  const next = () => show(index + 1)
  const previous = () => show(index - 1)

  useKeys({
    ArrowRight: next,
    PageDown: next,
    ' ': next,
    ArrowLeft: previous,
    PageUp: previous,
    Home: () => show(0),
    End: () => show(screens.length - 1),
    ...keys,
  })

  return {
    current: screens[index],
    following: screens.at(index + 1),
    isFirst: index === 0,
    isLast: index === screens.length - 1,
    next,
    previous,
  }
}

import { useEffect, useEffectEvent } from 'react'

/** Calls the handler of the pressed key, unless a control on the page needs that key. */
export function useKeys(handlers: Record<string, () => void>) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest('input:not([type="range"]), textarea, select')) return
    if (target?.closest('[role="dialog"], [role="menu"]')) return
    if (event.key === ' ' && target?.closest('button, a')) return

    const handler = handlers[event.key]
    if (!handler) return
    // Tabs and the slider also use the arrows: only one of us must move.
    event.preventDefault()
    event.stopPropagation()
    handler()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener, { capture: true })
    return () => window.removeEventListener('keydown', listener, { capture: true })
  }, [])
}

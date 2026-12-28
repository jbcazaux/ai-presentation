import { useLayoutEffect, useRef } from 'react'

/** Width, in CSS pixels, that slides are designed for. */
const SLIDE_WIDTH = 880
const PHONE_WIDTH = 700
const SMALLEST_ZOOM = 0.7

/** Makes a slide fill the screen: as large as its width and its height allow. */
export function useFitZoom(slideKey: string) {
  const area = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const areaElement = area.current!
    const frameElement = frame.current!
    const { style } = content.current!

    const fit = () => {
      style.minBlockSize = '0'
      if (areaElement.clientWidth < PHONE_WIDTH) {
        style.zoom = '1'
        return
      }
      const { paddingTop, paddingBottom } = getComputedStyle(areaElement)
      const available =
        areaElement.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)

      let zoom = Math.max(areaElement.clientWidth / SLIDE_WIDTH, SMALLEST_ZOOM)
      style.zoom = String(zoom)
      while (
        zoom > SMALLEST_ZOOM &&
        (frameElement.offsetHeight > available ||
          frameElement.scrollWidth > frameElement.clientWidth)
      ) {
        zoom = Math.max(zoom - 0.03, SMALLEST_ZOOM)
        style.zoom = String(zoom)
      }
      style.minBlockSize = `${Math.floor(available / zoom) - 1}px`
    }

    areaElement.scrollTop = 0
    const observer = new ResizeObserver(fit)
    observer.observe(areaElement)
    void document.fonts.ready.then(fit)
    fit()
    return () => observer.disconnect()
  }, [slideKey])

  return { area, frame, content }
}

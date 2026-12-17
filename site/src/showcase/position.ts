export interface Chapter {
  id: string
  offset: number
  progress: number
}

interface Position extends Omit<Chapter, 'id'> {
  track: HTMLElement
  scroll: number
}

function measure(track: HTMLElement) {
  const { top, height } = track.getBoundingClientRect()
  const distance = Math.max(0, height - track.firstElementChild!.getBoundingClientRect().height)
  return { top, height, distance }
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value))
}

/** Keep the full range reachable while a compact view crosses the middle of the viewport. */
export function scrollProgress(track: HTMLElement) {
  const { top, height, distance } = measure(track)
  return clamp(distance > 1 ? -top / distance : .5 + (innerHeight - height - 2 * top) / (innerHeight + height))
}

/** Reapply the visible chapter and its sticky progress only when the page geometry changes. */
export function keepPosition(gallery: HTMLElement, motion: MediaQueryList, signal: AbortSignal, chapter?: Chapter) {
  let anchor: Position | undefined
  let reduced = motion.matches

  /** A shorter page can dispatch a scroll event before its media query change. */
  function remember() {
    if (reduced !== motion.matches) return
    const track = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest<HTMLElement>('[data-track]')
    if (!track) {
      anchor = undefined
      return
    }
    const { top, distance } = measure(track)
    const saved = track === anchor?.track ? anchor.progress : 0
    const progress = distance > 1 ? clamp(-top / distance) : saved
    anchor = { track, scroll: scrollY, offset: (top + distance * progress) / innerHeight, progress }
  }

  /** A jump made after reflow takes priority. A shorter page can clamp the old scroll offset. */
  function restore() {
    reduced = motion.matches
    if (!anchor) return
    const limit = document.documentElement.scrollHeight - innerHeight
    if (Math.abs(scrollY - Math.min(anchor.scroll, limit)) > 1) return remember()
    const { track, offset, progress } = anchor
    const { top, distance } = measure(track)
    const delta = top + distance * progress - innerHeight * offset
    if (Math.abs(delta) > .5) window.scrollBy({ top: delta, behavior: 'instant' })
    anchor.scroll = scrollY
  }

  remember()
  window.addEventListener('scroll', remember, { passive: true, signal })
  window.addEventListener('resize', restore, { signal })
  motion.addEventListener('change', restore, { signal })

  /** WebKit can reapply the URL fragment through the first frame after pageshow. */
  function resume() {
    if (!chapter || signal.aborted) return
    const track = document.getElementById('scene-' + chapter.id)
    if (!track) return
    anchor = { ...chapter, track, scroll: scrollY }
    restore()
  }
  if (chapter) {
    const schedule = () => requestAnimationFrame(() => requestAnimationFrame(resume))
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('pageshow', schedule, { once: true, signal })
  }

  function visible() {
    remember()
    if (!anchor) return
    const { track, offset, progress } = anchor
    return { id: track.dataset.track!, offset, progress }
  }

  function still(value: boolean) {
    if (gallery.hasAttribute('data-still') === value) return
    remember()
    gallery.toggleAttribute('data-still', value)
    restore()
  }
  return { still, visible }
}

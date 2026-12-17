/** A paused canvas redraws on input, resize and asynchronous results. Hidden canvases never tick. */
export function playback(canvas: HTMLCanvasElement, controls: HTMLElement, signal: AbortSignal, fail: (e: unknown) => void) {
  const viewport = canvas.parentElement!
  const toggle = document.querySelector<HTMLButtonElement>('[data-play-demo]')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let running = !media.matches, animated = true
  let draw: ((dt: number) => void) | undefined
  let visible = false, last = 0, next = 0
  function request() {
    if (draw && visible && !next && !document.hidden && !signal.aborted) next = requestAnimationFrame(tick)
  }
  function tick(time: number) {
    next = 0
    if (!draw || !visible || signal.aborted || document.hidden || canvas.hasAttribute('data-context-lost')) return
    const dt = last && running ? Math.min((time - last) / 1000, .1) : 0
    last = running ? time : 0
    try {
      draw(dt)
      if (!viewport.hasAttribute('data-ready') && canvas.ariaBusy !== 'true') viewport.dataset.ready = ''
      if (running && animated) request()
    } catch (reason) {
      fail(reason)
    }
  }
  function play(value: boolean) {
    running = value
    if (toggle) {
      toggle.dataset.playDemo = running ? 'playing' : 'paused'
      toggle.title = running ? 'Pause preview' : 'Play preview'
      toggle.setAttribute('aria-label', toggle.title)
    }
    last = 0
    request()
  }
  if (toggle) {
    play(toggle.dataset.playDemo ? toggle.dataset.playDemo === 'playing' : !media.matches)
    toggle.addEventListener('click', () => play(!running), { signal })
    media.addEventListener('change', () => play(!media.matches), { signal })
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    last = 0
    request()
  })
  visibility.observe(viewport)
  document.addEventListener('visibilitychange', () => { last = 0; request() }, { signal })
  for (const event of ['input', 'change', 'click']) controls.addEventListener(event, request, { signal })
  viewport.addEventListener('click', request, { signal })
  viewport.addEventListener('change', request, { signal })
  canvas.addEventListener('resetcamera', request, { signal })
  canvas.addEventListener('pointermove', event => { if (event.buttons) request() }, { signal })
  signal.addEventListener('abort', () => {
    visibility.disconnect()
    cancelAnimationFrame(next)
    delete viewport.dataset.ready
  })
  return {
    request,
    frame(callback: (dt: number) => void, mode?: 'on-demand') {
      animated = mode !== 'on-demand'
      if (toggle) toggle.hidden = !animated
      draw = callback
      request()
    },
  }
}

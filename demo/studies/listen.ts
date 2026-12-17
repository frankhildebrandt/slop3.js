import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, plate, samples, trace } from './scales.js'

type Play = (context: AudioContext) => void | (() => void) | Promise<void>

/** Start audio only on an explicit gesture. Navigation and backgrounding stop all voices. */
export function listen(demo: DemoContext, durationMs: number, play: Play) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Listen'
  demo.controls.append(button)
  let current: AudioContext | undefined, timer = 0, release: (() => void) | undefined
  function stop() {
    window.clearTimeout(timer)
    release?.()
    release = undefined
    void current?.close().catch(() => {})
    current = undefined
    button.textContent = 'Listen'
  }
  button.addEventListener('click', async () => {
    if (current) return stop()
    let session: AudioContext | undefined
    try {
      session = current = new AudioContext()
      button.textContent = 'Stop'
      await session.resume()
      if (current !== session) return
      const end = await play(session)
      if (current !== session) return end?.()
      release = end || undefined
      timer = window.setTimeout(stop, durationMs)
    } catch (reason) {
      if (current !== session) return
      stop()
      if (!demo.signal.aborted) demo.fail(reason)
    }
  }, { signal: demo.signal })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() }, { signal: demo.signal })
  demo.onDispose(stop)
}

export const sampleRate = 22050

export function buffer(context: AudioContext, pcm: Float32Array) {
  const data = context.createBuffer(1, pcm.length, sampleRate)
  data.getChannelData(0).set(pcm)
  return data
}

export function sound(context: AudioContext, pcm: Float32Array, output: AudioNode = context.destination,
  pan = 0, level = .15, offset = 0) {
  const channel = context.createStereoPanner()
  channel.pan.value = pan
  const gain = context.createGain()
  gain.gain.value = level
  const voice = context.createBufferSource()
  voice.buffer = buffer(context, pcm)
  voice.connect(gain).connect(channel).connect(output)
  voice.start(context.currentTime + offset)
}

/** A quiet, self-contained test tone with a short attack and natural release. */
export function note(hz: number, seconds = .34) {
  return Float32Array.from({ length: Math.floor(sampleRate * seconds) }, (_, i) => {
    const t = i / sampleRate
    return Math.sin(t * hz * 2 * Math.PI) * Math.min(1, t * 225) * (1 - t / seconds) ** 2
  })
}

/** Display a closeup of the attack above the full peak envelope. */
export function waveform(demo: DemoContext, controls: Array<() => number>, build: (...args: number[]) => Float32Array,
  audition = true) {
  const render = () => build(...controls.map(read => read()))
  if (audition) listen(demo, 1300, context => sound(context, render()))
  still(demo, controls, ctx => {
    const data = render()
    const envelope = new Float32Array(121)
    for (let i = 0; i < data.length; i++) {
      const bin = Math.floor(i / data.length * envelope.length)
      envelope[bin] = Math.max(envelope[bin], Math.abs(data[i]))
    }
    const peak = Math.max(.001, ...envelope)
    fitDiagram(ctx)
    grid(ctx)
    trace(ctx, samples(data.subarray(0, 512), -64, 64 / peak), gem[1])
    envelope.forEach((value, i) => {
      const h = Math.max(.9, 48 * value / peak)
      plate(ctx, i * 4 - 242, 84 - h, 3, 2 * h, i < 10 ? gem[3] : gem[2], 1)
    })
    label(ctx, [0, 158], 'AMPLITUDE  ·  ' + data.length + ' SAMPLES')
    demo.stats({ Peak: peak.toFixed(3), Duration: Math.round(data.length / sampleRate * 1000) + ' ms' })
  })
}

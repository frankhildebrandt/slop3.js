import { motion } from '../../examples/audio-spectrum-track.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { sampleRate, sound } from './listen.js'
import { samples, trace } from './scales.js'
import { timeline } from './timeline.js'

/** Alternate low kicks and high chimes so each band has a recognizable rhythm. */
function pattern() {
  const pcm = new Float32Array(sampleRate * 3)
  for (const [step, pitch] of [96, 0, 960, 96, 0, 1280, 96, 1440, 96, 0, 1920, 1280].entries()) {
    if (!pitch) continue
    for (let i = 0; i < .24 * sampleRate; i++) {
      const t = i / sampleRate
      pcm[Math.round(sampleRate * (.01 + step / 4)) + i] = Math.sin(t * pitch * 2 * Math.PI) * Math.exp(-19 * t)
    }
  }
  return pcm
}

export default function preview(demo: DemoContext) {
  const release = demo.slider('Release (s)', 0, .54, .12, .01)
  const pcm = pattern()
  let seconds = release()
  let tracks = motion(pcm, sampleRate, 60, seconds)
  timeline(demo, 3, .56, (ctx, time) => {
    if (release() !== seconds) {
      seconds = release()
      tracks = motion(pcm, sampleRate, 60, seconds)
    }
    const index = Math.floor(time * 60)
    const lanes = [tracks.bass, tracks.treble, tracks.hits]
    const cursor = 378 * (index / (tracks.hits.length - 1) - .5) + 57
    stroke(ctx, [[cursor, -156], [cursor, 140]], 2, '#cfeeff88')
    lanes.forEach((values, i) => {
      const y = 110 * (i - 1)
      const ink = gem[[1, 4, 3][i]]
      const radius = 10 + 20 * values[index]
      marker(ctx, [-204, y - 10], 34, '#071d45')
      ring(ctx, [-204, y - 10], radius, ink, 3)
      glow(ctx, [-204, y - 10], radius * .83, ink)
      label(ctx, [-204, y + 39], ['Bass', 'Treble', 'Flux'][i], ink)
      ctx.save()
      ctx.translate(57, y)
      stroke(ctx, [[-189, 26], [189, 26]], 2, '#708eb561')
      trace(ctx, samples(values, 26, 68, 378), ink, index)
      ctx.restore()
    })
    demo.stats({ Frame: index, Flux: tracks.hits[index].toFixed(2) })
  }, context => sound(context, pcm))
}

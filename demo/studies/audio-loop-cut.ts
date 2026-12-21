import { loopPreview } from '../../examples/audio-loop-cut.js'
import type { DemoContext } from '../context.js'
import { glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { buffer, sampleRate } from './listen.js'
import { plate, trace } from './scales.js'
import { timeline } from './timeline.js'

/** Show the head, the pickup and the actual rendered samples on both sides of the wrap. */
export default function preview(demo: DemoContext) {
  const lead = demo.slider('Pickup (ms)', 15, 250, 140, 5)
  const tone = Float32Array.from({ length: Math.ceil(sampleRate * 1.25) }, (_, i) => {
    const t = i / sampleRate
    return .16 * Math.sin(2 * Math.PI * 220.36 * t) + .048 * Math.sin(2 * Math.PI * 441 * t)
  })
  let ms = lead(), clip = loopPreview(tone, sampleRate, ms / 1000)
  timeline(demo, 4, .92, (ctx, time) => {
    if (ms !== lead()) {
      ms = lead()
      clip = loopPreview(tone, sampleRate, ms / 1000)
    }
    const phase = time % 1
    const { mix } = clip.picture(phase * 30)
    const w = ms * .48
    plate(ctx, -240, -136, 480, 55, '#2b446c')
    plate(ctx, 240 - w, -136, w, 55, gem[3])
    label(ctx, [-58, -108], '1 s   /   30 FRAMES', '#edfaff', 18)
    stroke(ctx, [[phase * 480 - 240, -152], [phase * 480 - 240, -65]], 4, '#ffffff')
    glow(ctx, [phase * 480 - 240, -65], 18, gem[4])
    label(ctx, [-128, -24], 'OUTGOING', gem[3])
    label(ctx, [128, -24], 'RETURN', gem[1])
    const data = clip.pcm
    for (const sign of [-1, 1]) {
      trace(ctx, Array.from({ length: 241 }, (_, i) => {
        const sample = Math.round(i * sign * sampleRate / 24000)
        return [i * sign, 65 - 250 * data[(sample + data.length) % data.length]]
      }), sign < 0 ? gem[3] : gem[1])
    }
    stroke(ctx, [[0, -3], [0, 138]], 2, '#fff3d4')
    glow(ctx, [0, 65 - 250 * data[0]], 18 + mix * 24, gem[4])
    demo.stats({ Pickup: ms + ' ms', 'Picture mix': Math.round(mix * 100) + '%', Samples: data.length })
  }, context => {
    const source = context.createBufferSource()
    source.buffer = buffer(context, clip.pcm)
    source.loop = true
    source.connect(context.destination)
    source.start()
  })
}

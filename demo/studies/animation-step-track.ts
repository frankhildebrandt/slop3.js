import { shuffle } from '../../examples/animation-step-track.js'
import type { StepTrack } from 'slop3.js/animation/step-track'
import type { DemoContext } from '../context.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { oval, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

type Pose = ReturnType<StepTrack['poseAt']>

function shoe(ctx: Pen, { x, z, yaw, rise }: Pose, color: string, side: number) {
  ctx.save()
  ctx.translate(x, -z)
  ctx.rotate(yaw)
  oval(ctx, [0, 7], 28, 62, '#080d208c')
  ctx.translate(0, -rise)
  const scale = 1 + rise / 185
  ctx.scale(scale * side, scale)
  plate(ctx, -24, -45, 50, 105, '#111834', 24)
  oval(ctx, [0, -29], 30, 39, '#111834')
  plate(ctx, -21, -47, 42, 99, color, 21)
  oval(ctx, [0, -29], 27, 35, color)
  oval(ctx, [-9, -42], 13, 9, '#ffffff70')
  plate(ctx, -15, 13, 30, 34, '#10253c', 13)
  for (let i = 0; i < 4; i++) {
    stroke(ctx, [[-13, -19 + i * 7], [13, -16 + i * 7]], 4, '#fff5db')
  }
  ctx.restore()
}

export default function preview(demo: DemoContext) {
  const height = demo.slider('Lift', 0, 58, 32)
  let lift = height(), feet = shuffle(lift)
  timeline(demo, 4, .45, (ctx, time) => {
    if (lift !== height()) {
      lift = height()
      feet = shuffle(lift)
    }
    const l = feet.left.poseAt(time), r = feet.right.poseAt(time)
    plate(ctx, -250, -145, 500, 273, wash(ctx, -145, 128, '#273663', '#1d3657', '#284387'), 24)
    for (let i = -3; i <= 3; i++) {
      for (let j = -2; j <= 2; j++) {
        if ((i + j) % 2) plate(ctx, i * 66 - 32, j * 50 - 33, 64, 48, '#99dcff12', 5)
      }
    }
    const colors = [gem[1], gem[4]]
    shoe(ctx, l, colors[0], -1)
    shoe(ctx, r, colors[1], 1)
    for (let i = 0; i < 4; i++) {
      const left = i === 1 || i === 2, x = i * 112 - 168
      const color = colors[left ? 0 : 1]
      plate(ctx, x - 52, 141, 104, 24, color + '44', 12)
      label(ctx, [x, 154], left ? 'L' : 'R', color, 16)
    }
    marker(ctx, [(time - 2) * 112, 174], 5, '#fff4d0')
    demo.stats({ Time: time.toFixed(2) + ' s', Left: l.rise.toFixed(1), Right: r.rise.toFixed(1) })
  })
}

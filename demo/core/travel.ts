import { courier } from '../../examples/animation-travel.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { marker, stroke } from './route-drawing.js'

export default function travel(demo: DemoContext) {
  const phase = demo.slider('Journey', 0, 100, 43)
  const top = demo.slider('Speed limit', 24, 145, 80), ramp = demo.slider('Acceleration', 12, 93, 36)
  still(demo, [phase, top, ramp], (ctx, progress, speed, acceleration) => {
    belowStats(ctx)
    const { run, stops } = courier(speed, acceleration)
    const seconds = run.duration * progress / 100, distance = run.at(seconds)
    const x = 4.8 * progress - 240
    for (let i = 0; i <= 10; i++) {
      stroke(ctx, [[48 * i - 240, 115], [48 * i - 240, -148]], 1.5, '#a4cdff32')
    }
    for (let i = 0; i <= 5; i++) {
      stroke(ctx, [[-240, 115 - i * 52], [240, 115 - i * 52]], 1.5, '#a4cdff32')
    }
    stroke(ctx, stops.map((d, i) => [i * 8 - 240, 115 - .72 * d]), 5, '#62f8ed')
    stroke(ctx, stops.slice(1).map((d, i) => [i * 8 - 236, 115 - (d - stops[i]) * 100 / run.duration]), 4, '#d497ff')
    stroke(ctx, [[x, -152], [x, 123]], 2, '#ffcf72')
    marker(ctx, [x, 115 - .72 * distance], 9, '#ffcf72')
    stroke(ctx, [[-164, 154], [164, 154]], 9, '#536993')
    const front = distance * 328 / 360 - 164
    stroke(ctx, [[-164, 154], [front, 154]], 9, '#62f8ed')
    ctx.beginPath()
    ctx.roundRect(front - 21, 135, 42, 19, [6, 14, 4, 4])
    ctx.fillStyle = '#ffbf61'
    ctx.fill()
    for (const side of [-1, 1]) marker(ctx, [front + side * 11, 155], 5, '#fff1da')
    demo.stats({ Time: seconds.toFixed(2) + ' s', Distance: distance.toFixed(1), Duration: run.duration.toFixed(2) + ' s' })
  })
}

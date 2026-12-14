import { amber } from '../../examples/lighting-palette.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from './light-drawing.js'
import { stroke } from './route-drawing.js'

export default function paletteDemo(demo: DemoContext) {
  const steps = demo.slider('Levels', 4, 30, 16), power = demo.slider('Power', .3, 5, 1.8, .1)
  still(demo, [steps, power], (ctx, levels, exponent) => {
    fitDiagram(ctx)
    const color = amber(levels, exponent), stride = 560 / (levels + 1)
    const channels = ['#ff7156', '#80ffc7', '#7db6ff']
    for (let c = 0; c < 3; c++) {
      const curve = Array.from({ length: levels + 1 }, (_, i) => [(i - levels / 2) * stride, -42 - color(i)[c] * .45] as const)
      stroke(ctx, curve, 3, channels[c])
    }
    for (let i = 0; i <= levels; i++) {
      const [r, g, b] = color(i)
      const x = (i - levels / 2) * stride, w = stride * .83, css = 'rgb(' + [r, g, b] + ')'
      ctx.fillStyle = css
      ctx.shadowColor = css
      ctx.shadowBlur = 14
      ctx.beginPath()
      ctx.roundRect(x - w / 2, -13, w, 139, 5)
      ctx.fill()
      ctx.shadowBlur = 0
      stroke(ctx, [[x - w * .35, -6], [x + w * .35, -6]], 2, '#ffedb477')
      if (i % Math.ceil(levels / 12) === 0 || i === levels) {
        ctx.fillStyle = '#bdd8ff'
        ctx.font = '16px monospace'
        ctx.textAlign = 'center'
        ctx.fillText(String(i), x, 156)
      }
    }
    demo.stats({ Levels: levels, Power: exponent.toFixed(1), Bytes: (levels + 1) * 4 })
  })
}

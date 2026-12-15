import { cloudBox } from '../../examples/three-volume-box.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { glow } from '../core/light-drawing.js'
import { gem, project } from './blocks.js'
import { polygon } from '../terrain/drawing.js'

export default function preview(demo: DemoContext) {
  const angle = demo.slider('Heading', 0, 180, 25)
  const height = demo.slider('Thickness', 1, 5, 3, 0.1)
  still(demo, [angle, height], (ctx, angle, height) => {
    const { box, cube } = cloudBox(angle * Math.PI / 180, height)
    const at = project(ctx, 0, 31, 86)
    cube.updateMatrix()
    const { elements: m } = cube.matrix
    function side(y: number) {
      return [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([x, z]) =>
        at(x * m[0] + z * m[8], y * m[5] + m[13], x * m[2] + z * m[10]))
    }
    const bottom = side(-1), top = side(1)
    polygon(ctx, bottom, '#4082e77a', gem[2], 2)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      polygon(ctx, [top[i], top[j], bottom[j], bottom[i]], '#60bfff32', gem[6], 1.5)
    }
    polygon(ctx, top, '#83e4fc65', '#dcffff', 2)
    glow(ctx, at(0, box.center.y, 0), 39, gem[4])
    demo.stats({ Center: box.center.y.toFixed(2), Heading: angle + '°' })
  })
}

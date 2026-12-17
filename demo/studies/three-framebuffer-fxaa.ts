import { edgePass } from '../../examples/three-framebuffer-fxaa.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl }) => {
    const edge = edgePass(gl)
    return { finish: () => edge.draw(true), dispose: edge.dispose }
  })
}

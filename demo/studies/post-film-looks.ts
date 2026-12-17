import { emulsion } from '../../examples/post-film-looks.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'
import { curve } from './curve.js'

export default function preview(demo: DemoContext) {
  const selector = demo.slider('Film stock', 0, 3, 1)
  const looks = ['analog', 'tealOrange', 'bleach', 'nordic'] as const
  exhibit(demo, ({ gl, input, output }) => {
    const strength = { value: 1 }
    const filters = looks.map(look => curve(gl, input, output, `
      ${emulsion(look)}
      uniform float strength;
      vec3 convertColor(vec3 rgb) {
        vec3 displayRgb = pow(rgb / (rgb + .9), vec3(.4545));
        return grade(displayRgb, strength);
      }
    `, { strength }))
    return {
      displayColor: true,
      draw(amount) {
        strength.value = amount
        return filters[selector()].render()
      },
      dispose() { filters.forEach(filter => filter.dispose()) },
    }
  }, 'Strength', 1)
}

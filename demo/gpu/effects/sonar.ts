import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { echo } from './sonar/echo.js'
import { submarine } from './sonar/submarine.js'
import { extent, survey } from './sonar/survey.js'
import type { Compose } from './stage.js'

const sonar: Compose = async stage => {
  const scan = survey(), field = stage.texture({ size: extent, format: 'rgba32float' })
  stage.prepare = (values, time) => {
    const x = (values[8] - .5) * Math.min(.59, .436 * values[0] / values[1]) + .027 * Math.sin(time * .72)
    const z = .051 * Math.sin(x * 13 + time * .28)
    const cell = (v: number) => Math.round((v + 1) * extent / 2)
    const pixels = scan(cell(x), cell(z), Math.round(7 + 9 * values[9]))
    if (pixels) field.update(pixels)
    values[8] = x
    values[9] = z
  }
  const layer = await stage.layer(skyNoiseWgsl + submarine + echo)
  const layers = [layer(field.view)]
  return () => paint => paint('screen', layers)
}

export default sonar

import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { district, width } from './neonport/blocks.js'
import { towers } from './neonport/towers.js'
import { waterfront } from './neonport/waterfront.js'
import type { Compose } from './stage.js'

const neonport: Compose = async stage => {
  const lights = district(), blocks = stage.texture({ size: width, format: 'rgba32float' })
  stage.prepare = (values, time) => {
    const phase = values[8] * .8 + time * .108 - .11
    const train = 22 * (phase - Math.floor(phase) - .5)
    values[8] = train
    const pixels = lights(Math.floor(width * .5 + train), .28 + 2.8 * values[9], Math.round(130 * values[10]))
    if (pixels) blocks.update(pixels)
  }
  const layer = await stage.layer(skyNoiseWgsl + towers + waterfront)
  const layers = [layer(blocks.view)]
  return () => paint => paint('screen', layers)
}

export default neonport

import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { bridge } from './ravine/bridge.js'
import { cliffs, size } from './ravine/cliffs.js'
import { valley } from './ravine/valley.js'
import type { Compose } from './stage.js'

const ravine: Compose = async stage => {
  const relief = stage.texture({ size, format: 'rgba32float' })
  let peaks = -1, hills = -1
  stage.prepare = values => {
    if (peaks === values[9] && hills === values[10]) return
    peaks = values[9]
    hills = values[10]
    relief.update(cliffs(peaks, hills))
  }
  const layer = await stage.layer(skyNoiseWgsl + bridge + valley)
  const layers = [layer(relief.view)]
  return () => paint => paint('screen', layers)
}

export default ravine

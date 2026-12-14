import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import type { Compose } from './stage.js'
import { railway } from './viaduct/railway.js'
import { panorama } from './viaduct/panorama.js'

const viaduct: Compose = async stage => {
  const sample = railway(), poses = stage.buffer(6 * 16)
  stage.prepare = (values, time) => poses.write(sample(time, values[8], values[9], values[10]))
  const valley = await stage.layer(skyNoiseWgsl + panorama)
  const layers = [valley(poses.view)]
  return () => paint => paint('screen', layers)
}

export default viaduct

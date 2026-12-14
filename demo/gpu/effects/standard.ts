import { clothFinish } from 'slop3.js/materials/finishes'
import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { sunSeal } from '../../core/sun-seal.js'
import { field } from './field-texture.js'
import type { Compose } from './stage.js'
import { palace } from './standard/palace.js'
import { rig, grid, silk } from './standard/silk.js'
import { heraldry } from './standard/heraldry.js'

const standard: Compose = async stage => {
  const [sky, banner] = await Promise.all([
    stage.layer(skyNoiseWgsl + palace, { depth: 'read' }),
    stage.layer(silk + heraldry, { depth: 'write', mesh: { vertices: grid * grid * 6, instances: 1 } }),
  ])
  const twill = clothFinish()
  const sun = field(stage, 160, 'rgba8unorm').update(sunSeal(160, 14, 2))
  const fabric = field(stage, twill.width, 'rgba8unorm').update(twill.normal)
  const layers = [sky(), banner(rig(stage), sun, fabric, stage.linear)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default standard

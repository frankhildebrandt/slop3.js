import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { cloudVolume } from '../../../examples/webgpu-volumetric-clouds.js'
import { sunrise } from '../../../examples/webgpu-solar-disc.js'
import { rain } from '../../../examples/webgpu-lens-drops.js'
import { frost } from '../../../examples/webgpu-lens-frost.js'
import { glass } from '../../../examples/webgpu-radial-lens.js'
import { sampleTexture } from './common.js'
import { paint, type Compose } from './stage.js'
import { clouds } from './jetstream/clouds.js'
import { airfoil } from './jetstream/airfoil.js'
import { windowPane } from './jetstream/window.js'

const flight = [skyNoiseWgsl, ...sunrise, clouds, airfoil].join('\n')
const windowLayer = [skyNoiseWgsl, ...rain, ...frost, ...glass, windowPane].join('\n')

const jetstream: Compose = async stage => {
  const [air, pane] = await Promise.all([stage.layer(flight, { color: 'rgba16float' }), stage.layer(windowLayer)])
  const volume = stage.input(sampleTexture(stage.device, cloudVolume(54), 64, true))
  const sampler = stage.device.createSampler({
    addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat', minFilter: 'linear', magFilter: 'linear',
  })
  const field = air(volume, sampler)
  return (w, h) => {
    const image = stage.target(w, h)
    const post = pane(image, stage.linear)
    return (encoder, output) => {
      paint(encoder, image, [field])
      paint(encoder, output, [post])
    }
  }
}

export default jetstream

import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { paint, type Compose } from './stage.js'
import { perspective } from './perspective.js'
import { lighting, radiance } from './geode/lighting.js'
import { geometry, cavern, depth } from './geode/shards.js'
import { gemstones } from './geode/facets.js'
import { motes, blur } from './geode/lustre.js'
import { floor, finishCave } from './geode/floor.js'

const geode: Compose = async stage => {
  const base = perspective + cavern + skyNoiseWgsl + radiance
  const hdr = { color: 'rgba16float', depth: 'write' } as const
  const [shadow, mirror, facets, stone, dust, across, vertical, grade] = await Promise.all([
    stage.layer(perspective + cavern + depth, { color: null, depth: 'write', mesh: geometry }),
    stage.layer(base + gemstones(true), { ...hdr, mesh: geometry }),
    stage.layer(base + gemstones(false), { ...hdr, mesh: geometry }),
    stage.layer(base + floor, hdr),
    stage.layer(perspective + cavern + motes, { ...hdr, depth: 'read', blend: 'add', mesh: { vertices: 6, instances: 260 } }),
    stage.layer(blur(true), { color: 'rgba16float' }),
    stage.layer(blur(false), { color: 'rgba16float' }),
    stage.layer(finishCave),
  ])
  const illuminate = lighting(stage)
  return (w, h) => {
    const map = stage.target(1024, 1024, 'depth32float')
    const color = stage.target(w, h), z = stage.target(w, h, 'depth32float')
    const reflection = stage.target(Math.ceil(w / 2), Math.ceil(h / 2))
    const mirrorDepth = stage.target(Math.ceil(w / 2), Math.ceil(h / 2), 'depth32float')
    const quarter = () => stage.target(Math.ceil(w / 4), Math.ceil(h / 4))
    const a = quarter(), b = quarter()
    const inputs = illuminate(map)
    const silhouettes = [shadow()], images = [mirror(...inputs)]
    const scene = [stone(...inputs, reflection), facets(...inputs), dust()]
    const blurX = [across(color, stage.linear)], blurY = [vertical(a, stage.linear)]
    const final = [grade(color, stage.linear, b)]
    return (encoder, output) => {
      paint(encoder, null, silhouettes, map)
      paint(encoder, reflection, images, mirrorDepth)
      paint(encoder, color, scene, z)
      paint(encoder, a, blurX)
      paint(encoder, b, blurY)
      paint(encoder, output, final)
    }
  }
}

export default geode

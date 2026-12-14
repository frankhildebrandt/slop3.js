import { batchVolumeUploads } from 'slop3.js/three/volume-uploads'
import { BoxGeometry, Color, Data3DTexture, Group, LinearFilter, Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { normalLocal, positionLocal, texture3D, vec3 } from 'three/tsl'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

const size = 64, depth = 24, slabs = 6
const colors = [0x172789, 0x295aff, 0x12eadf, 0xffdb73, 0xff5733, 0x8828ce, 0x172789].map(hex => new Color(hex))

/** Generate a spiral that twists from the back of the volume to the front. */
function fill(pixels: Uint8Array, time: number, twist: number) {
  const color = new Color()
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + .5) / size - .5, v = (y + .5) / size - .5
    const phase = Math.atan2(v, u) / Math.PI + Math.hypot(u, v) * twist + time
    for (let z = 0; z < depth; z++) {
      const wave = phase + .7 * z / depth
      const t = (wave - Math.floor(wave)) * (colors.length - 1)
      const i = Math.floor(t)
      color.lerpColors(colors[i], colors[i + 1], t - i)
      const offset = ((z * size + y) * size + x) * 4
      pixels[offset] = color.r * 255
      pixels[offset + 1] = color.g * 255
      pixels[offset + 2] = color.b * 255
      pixels[offset + 3] = 255
    }
  }
}

export default async function volumeUploads(demo: DemoContext) {
  const { renderer, scene, device, animate, render } = await view(demo, 9.8, 6.3)
  demo.signal.throwIfAborted()
  const pixels = new Uint8Array(size * size * depth * 4)
  const texture = new Data3DTexture(pixels, size, size, depth)
  texture.magFilter = texture.minFilter = LinearFilter
  const holder = { value: texture }
  const stack = new Group()
  stack.rotation.set(.28, .91, 0)
  scene.add(stack)
  const geometry = new BoxGeometry()
  const parts = Array.from({ length: slabs }, (_, i) => {
    const material = new MeshBasicNodeMaterial()
    const p = positionLocal.add(.5)
    const uvw = vec3(p.xy, p.z.add(i).div(slabs))
    material.colorNode = texture3D(texture, uvw).rgb.mul(normalLocal.z.mul(.55).add(.45))
    const part = new Mesh(geometry, material)
    part.scale.set(3.3, 3.3, 3.3 / slabs)
    stack.add(part)
    return part
  })

  let writes = 0
  const queue = device?.queue
  if (queue) {
    const { writeTexture } = queue
    queue.writeTexture = (destination, ...args) => {
      if (destination.texture.dimension === '3d') writes++
      writeTexture.call(queue, destination, ...args)
    }
    demo.onDispose(() => { queue.writeTexture = writeTexture })
  }
  let detach: (() => void) | undefined
  demo.onDispose(() => {
    detach?.()
    for (const part of parts) part.material.dispose()
    geometry.dispose()
    texture.dispose()
  })

  const gap = demo.slider('Slice spacing', 0, 1, .7, .05)
  const twist = demo.slider('Spiral turns', 1, 5, 2.5, .1)
  const batch = queue && demo.toggle('Batch uploads', true)
  let time = 0
  animate(dt => {
    if (queue && batch && batch() !== Boolean(detach)) {
      detach?.()
      detach = batch() ? batchVolumeUploads(renderer.backend, queue, holder) : undefined
    }
    for (const [i, part] of parts.entries()) part.position.z = (i - (slabs - 1) / 2) * (part.scale.z + gap())
    time += dt * .18
    fill(pixels, time, twist())
    texture.needsUpdate = true
    writes = 0
    const { drawCalls } = render()
    demo.stats(queue ? { Layers: depth, Upload: pixels.byteLength / 1024 + ' KiB', 'Texture writes': writes } : { Layers: depth, Upload: pixels.byteLength / 1024 + ' KiB', Draws: drawCalls })
  })
}

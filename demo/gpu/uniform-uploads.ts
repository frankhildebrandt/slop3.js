import { batchUniformUploads } from 'slop3.js/three/uniform-uploads'
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three/webgpu'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

export default async function uploads(demo: DemoContext) {
  const { renderer, scene, device, animate, render } = await view(demo, 10.4, 5.2)
  demo.signal.throwIfAborted()
  const ball = new SphereGeometry(.183, 24, 16)
  const rod = new CylinderGeometry(.043, .043, 2.22, 12)
  const materials = [0x35ccfa, 0xff9f4e, 0xa1c9de]
    .map(color => new MeshStandardMaterial({ color, roughness: .17, metalness: .24 }))
  const helix = new Group()
  helix.rotation.z = .19
  scene.add(helix)
  const pairs = Array.from({ length: 32 }, () => {
    const pair = new Group()
    const a = new Mesh(ball, materials[0])
    const b = new Mesh(ball, materials[1])
    a.position.y = 1.11
    b.position.y = -1.11
    pair.add(a, b, new Mesh(rod, materials[2]))
    helix.add(pair)
    return pair
  })

  let writes = 0
  const queue = device?.queue
  if (queue) {
    const { writeBuffer } = queue
    queue.writeBuffer = (buffer, ...args) => {
      if (buffer.usage & GPUBufferUsage.UNIFORM) writes++
      return writeBuffer.call(queue, buffer, ...args)
    }
    demo.onDispose(() => { queue.writeBuffer = writeBuffer })
  }
  let detach: (() => void) | undefined
  demo.onDispose(() => {
    detach?.()
    ball.dispose()
    rod.dispose()
    for (const material of materials) material.dispose()
  })

  const count = demo.slider('Base pairs', 6, pairs.length, 24)
  const turns = demo.slider('Turns', 1, 4, 2, .1)
  const batch = queue && demo.toggle('Batch uploads', true)
  /** Prime the preceding pose on a still frame so the counter measures updated uniforms. */
  function draw(phase: number) {
    for (const [i, pair] of pairs.entries()) {
      pair.visible = i < count()
      const t = i / (count() - 1)
      pair.position.x = (t - .5) * 8
      pair.rotation.x = phase + t * turns() * Math.PI * 2
    }
    writes = 0
    return render()
  }

  let phase = 0
  animate(dt => {
    if (queue && batch && batch() !== Boolean(detach)) {
      detach?.()
      detach = batch() ? batchUniformUploads(renderer.backend) : undefined
    }
    phase += dt
    if (!dt && queue) draw(phase - 1 / 60)
    const { drawCalls } = draw(phase)
    demo.stats(queue ? { Meshes: count() * 3, 'Uniform writes': writes } : { Meshes: count() * 3, Draws: drawCalls })
  })
}

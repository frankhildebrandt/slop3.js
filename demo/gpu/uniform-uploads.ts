import { batchUniformUploads } from 'slop3.js/three/uniform-uploads'
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three/webgpu'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

export default async function uploads(demo: DemoContext) {
  const { renderer, scene, device, animate, render } = await view(demo, 10.4, 5.2)
  demo.signal.throwIfAborted()
  const ball = new SphereGeometry(.183, 24, 16)
  const rod = new CylinderGeometry(.043, .043, 2.22, 12)
  const materials = [0x1957ff, 0xff7d2a, 0x789acc].map(color => new MeshStandardMaterial({ color, roughness: .3 }))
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

  const { queue } = device
  const { writeBuffer } = queue
  let writes = 0
  queue.writeBuffer = (buffer, ...args) => {
    if (buffer.usage & GPUBufferUsage.UNIFORM) writes++
    return writeBuffer.call(queue, buffer, ...args)
  }
  let detach: (() => void) | undefined
  demo.onDispose(() => {
    detach?.()
    queue.writeBuffer = writeBuffer
    ball.dispose()
    rod.dispose()
    for (const material of materials) material.dispose()
  })

  const count = demo.slider('Base pairs', 6, pairs.length, 24)
  const turns = demo.slider('Turns', 1, 4, 2, .1)
  const batch = demo.toggle('Batch uploads', true)
  let phase = 0
  animate(dt => {
    if (batch() !== Boolean(detach)) {
      detach?.()
      detach = batch() ? batchUniformUploads(renderer.backend) : undefined
    }
    phase += dt
    for (const [i, pair] of pairs.entries()) {
      pair.visible = i < count()
      const t = i / (count() - 1)
      pair.position.x = (t - .5) * 8
      pair.rotation.x = phase + t * turns() * Math.PI * 2
    }
    writes = 0
    render()
    demo.stats({ Meshes: count() * 3, 'Uniform writes': writes })
  })
}

import { StaticDraws } from 'slop3.js/three/static-draws'
import { ConeGeometry, InstancedMesh, Mesh, MeshStandardNodeMaterial } from 'three/webgpu'
import { color, mix, positionWorld } from 'three/tsl'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

/** Distribute crystals at equal height intervals, separated by the golden angle. */
function crystals(count: number, geometry: ConeGeometry, material: MeshStandardNodeMaterial) {
  const angle = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, i) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.setFromSphericalCoords(1.6, Math.acos(1 - (2 * i + 1) / count), i * angle)
    mesh.lookAt(mesh.position.clone().multiplyScalar(2))
    return mesh
  })
}

export default async function staticDraws(demo: DemoContext) {
  const { scene, camera, renderer, device, render, animate } = await view(demo, 5.8, 5.6)
  demo.signal.throwIfAborted()
  const geometry = new ConeGeometry(.23, .72, 6).rotateX(Math.PI / 2)
  const material = new MeshStandardNodeMaterial({ flatShading: true, roughness: .23, metalness: .21 })
  material.colorNode = mix(color(0x3820ba), color(0x00f6ef), positionWorld.length().sub(1.28).clamp())
  const meshes = crystals(200, geometry, material)
  scene.add(...meshes)

  const moving = demo.slider('Moving meshes', 0, meshes.length, 40)
  const reuse = demo.toggle('Reuse draws', true)
  const orbit = demo.toggle('Orbit camera', true)
  const draws = device ? new StaticDraws(renderer.backend) : undefined
  draws?.prepare(material)
  const instances = device ? undefined : new InstancedMesh(geometry, material, meshes.length)
  if (instances) {
    meshes.forEach((mesh, index) => {
      mesh.updateMatrix()
      instances.setMatrixAt(meshes.length - index - 1, mesh.matrix)
    })
    scene.add(instances)
  }
  let reused = 0, regular = 0
  if (draws) renderer.setRenderObjectFunction((object, world, camera, geometry, source, group, lights, clipping, id) => {
    if (world === scene && source === material && !world.overrideMaterial && !group && !id) {
      if (reuse() && draws.submit(renderer.info, object, geometry, source, camera, lights, clipping)) {
        reused++
        return
      }
      regular++
    }
    renderer.renderObject(object, world, camera, geometry, source, group, lights, clipping, id)
  })
  demo.onDispose(() => {
    renderer.setRenderObjectFunction(null)
    draws?.dispose()
    instances?.dispose()
    geometry.dispose()
    material.dispose()
  })

  /** Sample two poses when paused so only unchanged objects can reuse a previous draw. */
  function draw(time: number) {
    for (const [i, mesh] of meshes.entries()) {
      mesh.visible = !instances?.visible || i < moving()
      mesh.scale.z = i < moving() ? 1.5 + .5 * Math.sin(time * 3 + i * .12) : 1
    }
    reused = regular = 0
    return render()
  }

  let angle = 0, time = 0
  animate(dt => {
    time += dt
    if (orbit()) angle += dt * .3
    camera.position.set(10 * Math.sin(angle), 2, 10 * Math.cos(angle))
    camera.lookAt(0, 0, 0)
    if (instances) {
      instances.count = reuse() ? meshes.length - moving() : 0
      instances.visible = instances.count > 0
    }
    if (!dt && draws && reuse()) draw(time - 1 / 60)
    const stats = draw(time)
    demo.stats(instances
      ? { Meshes: meshes.length, Instanced: instances.count, Draws: stats.drawCalls }
      : { Meshes: meshes.length, Reused: reused, Regular: regular })
  })
}

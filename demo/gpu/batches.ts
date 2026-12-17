import { BoxGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu'
import { color, mix, uv } from 'three/tsl'
import { batchMeshes } from '../../examples/three-batches.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

function knot(t: number) {
  const r = 2 + .8 * Math.cos(3 * t)
  return new Vector3(1.28 * r * Math.sin(2 * t), r * Math.cos(2 * t), .85 * Math.sin(3 * t))
}

/** Bake orientation and shading into the geometry so each transform is a pure translation. */
function block(material: MeshBasicNodeMaterial, t: number, step: number) {
  const position = knot(t)
  const tangent = knot(t + step / 2).sub(knot(t - step / 2))
  const geometry = new BoxGeometry(.82, .82, tangent.length() * .76)
  geometry.lookAt(tangent)
  const { normal, uv } = geometry.attributes
  const sun = new Vector3(-.5, .7, .5).normalize()
  for (let i = 0; i < normal.count; i++) {
    const diffuse = new Vector3().fromBufferAttribute(normal, i).dot(sun)
    const light = .49 + .45 * diffuse + .5 * Math.max(0, diffuse) ** 14
    uv.setXY(i, .5 + .5 * Math.cos(t), light)
  }
  const mesh = new Mesh(geometry, material)
  mesh.position.copy(position)
  return mesh
}

/** Merge once and vary the visible prefix, even on WebGL 2 without WEBGL_multi_draw. */
async function mergedBlocks(blocks: Mesh<BoxGeometry>[], material: MeshBasicNodeMaterial) {
  const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js')
  const copies = blocks.map(({ geometry, position }) =>
    geometry.clone().translate(position.x, position.y, position.z))
  const geometry = mergeGeometries(copies)
  for (const copy of copies) copy.dispose()
  return new Mesh(geometry, material)
}

export default async function batches(demo: DemoContext) {
  const { scene, camera, renderer, device, render, animate } = await view(demo, 9.6, 9)
  demo.signal.throwIfAborted()
  const material = new MeshBasicNodeMaterial()
  material.colorNode = mix(color(0x39e6ed), color(0x7854ff), uv().x).mul(uv().y)
    .add(color(0xe4f9ff).mul(uv().y.pow(8).mul(.17)))
  const direct = material.clone()
  const count = 180
  const step = 2 * Math.PI / count
  const blocks = Array.from({ length: count }, (_, i) => block(material, i * step, step))
  scene.add(...blocks)
  demo.onDispose(() => {
    for (const block of blocks) block.geometry.dispose()
    material.dispose()
    direct.dispose()
  })
  const merged = device ? undefined : await mergedBlocks(blocks, material)
  if (merged) {
    demo.onDispose(() => merged.geometry.dispose())
    demo.signal.throwIfAborted()
    scene.add(merged)
  } else if (device) demo.onDispose(batchMeshes(renderer, device, material))

  const visible = demo.slider('Visible meshes', 1, count, count)
  const batch = demo.toggle('Batch draws', true)
  let time = 0
  animate(dt => {
    time += dt
    camera.position.x = Math.sin(time * .5) * 4
    camera.lookAt(0, 0, 0)
    camera.rotateZ(time * .14)
    if (merged) {
      merged.visible = batch()
      merged.geometry.setDrawRange(0, visible() * blocks[0].geometry.index!.count)
    }
    for (const [index, block] of blocks.entries()) {
      block.visible = !merged?.visible && index < visible()
      block.material = batch() ? material : direct
    }
    const stats = render()
    demo.stats({ Meshes: visible(), 'Total draws': stats.drawCalls, Triangles: stats.triangles })
  })
}

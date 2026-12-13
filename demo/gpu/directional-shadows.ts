import { BoxGeometry, CylinderGeometry, Mesh, MeshStandardMaterial } from 'three/webgpu'
import { shadowFloor } from '../../examples/three-directional-shadows.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

/** A small vaulted gate gives the moving depth map a distinctive opening and separate thin shadows. */
export default async function directionalShadows(demo: DemoContext) {
  const { renderer, scene, camera, key, animate, render } = await view(demo, 8.6, 6.15)
  demo.signal.throwIfAborted()
  camera.position.set(4.5, 6, 9)
  camera.lookAt(0, -.5, 0)
  const floor = shadowFloor(key)
  const base = new CylinderGeometry(3.85, 3.7, .32, 72)
  const island = new Mesh(base, floor.receiver)
  island.position.y = -1.26
  scene.add(island)
  const box = new BoxGeometry()
  const palette = [0x2453bf, 0x407ffe, 0xff883b, 0x89acec, 0x14abac].map(color => new MeshStandardMaterial({ color }))
  function stone(x: number, y: number, z: number, width: number, height: number, depth: number, paint: number) {
    const mesh = new Mesh(box, palette[paint])
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, depth)
    mesh.castShadow = true
    scene.add(mesh)
    return mesh
  }
  for (const side of [-1, 1]) {
    const x = side * 1.25
    stone(x, -.95, 0, .82, .3, 1.05, 3)
    stone(x, -.19, 0, .56, 1.22, .72, 0)
    stone(x, .49, 0, .73, .16, .92, 2)
    for (let i = 0; i < 3; i++) stone(side * (2.05 + .45 * i), -.8 + .13 * i, -side * (.4 * i - .35), .25, .6 + .26 * i, .25, 4)
  }
  for (let i = 0; i < 13; i++) {
    const angle = Math.PI * (i + .5) / 13
    const keyStone = i === 6
    stone(1.25 * Math.cos(angle), .57 + 1.25 * Math.sin(angle), 0,
      keyStone ? .82 : .57, .295, keyStone ? .92 : .72, keyStone ? 2 : i % 2).rotation.z = angle
  }
  demo.onDispose(() => {
    floor.dispose()
    box.dispose()
    base.dispose()
    for (const material of palette) material.dispose()
  })
  const angle = demo.slider('Sun angle', -100, 100, -48)
  const height = demo.slider('Elevation', 20, 80, 48)
  const radius = demo.slider('Filter radius', 0, 8, 2, .5)
  let previous = ''
  animate(() => {
    const azimuth = angle() * Math.PI / 180
    key.position.set(Math.sin(azimuth) * 5, 5 * Math.tan(height() * Math.PI / 180), -Math.cos(azimuth) * 5)
    key.shadow.radius = radius()
    const pose = angle() + '/' + height()
    const refreshed = floor.update(renderer, scene, pose !== previous)
    previous = pose
    const { drawCalls } = render()
    demo.stats({ 'Map size': key.shadow.mapSize.x, 'Shadow pass': refreshed ? 'Drawn' : 'Reused', Draws: drawCalls })
  })
}

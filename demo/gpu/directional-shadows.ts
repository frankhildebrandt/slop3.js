import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { CylinderGeometry, Mesh, MeshStandardMaterial } from 'three/webgpu'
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
  const box = new RoundedBoxGeometry(1, 1, 1, 1, .056)
  const palette = [0x2a4669, 0x497491, 0xe9a456, 0xd1dad3, 0x397d82].map(color =>
    new MeshStandardMaterial({ color, roughness: .36 }))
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
    stone(x, -.19, 0, .54, 1.22, .72, 0)
    for (const y of [-.77, .39]) stone(x, y, 0, .63, .075, .84, 2)
    for (const u of [-.17, 0, .17]) stone(x + u, -.19, .37, .1, 1.06, .08, 1)
    stone(x, .49, 0, .73, .16, .92, 3)
    for (let i = 0; i < 3; i++) {
      const px = side * (2.06 + .43 * i), z = -side * (.4 * i - .35)
      const h = .46 + .25 * i
      stone(px, -1.1 + h / 2, z, .24, h, .24, 4)
      stone(px, -1.1 + h, z, .32, .08, .32, 2)
    }
  }
  for (let i = 0; i < 13; i++) {
    const angle = Math.PI * (i + .5) / 13
    const keyStone = i === 6
    stone(1.25 * Math.cos(angle), .57 + 1.25 * Math.sin(angle), 0,
      keyStone ? .82 : .57, .294, keyStone ? .94 : .72, keyStone ? 2 : i % 2).rotation.z = angle
    stone(1.48 * Math.cos(angle), .57 + 1.48 * Math.sin(angle), 0,
      .11, .355, .81, 2).rotation.z = angle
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
  }, 'on-demand')
}

import {
  BackSide, BoxGeometry, Color, CylinderGeometry, DirectionalLight, FogExp2, Group, HemisphereLight,
  IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, PerspectiveCamera,
  PointLight, Scene, SphereGeometry, TorusGeometry, Vector3,
} from 'three'
import type { Material } from 'three'

/** Layered stone arcades, a reflective canal and a kinetic orrery give lens passes several depth planes. */
export function courtyard() {
  const scene = new Scene()
  scene.fog = new FogExp2(0x684684, .045)
  const camera = new PerspectiveCamera(50, 1, .1, 120)
  const key = new DirectionalLight(0xffdbac, 2.45)
  key.position.set(6, 9, 3)
  const rim = new DirectionalLight(0x34d5ff, 2.1)
  rim.position.set(-5, 1, -6)
  const ambient = new HemisphereLight(0xf4ddff, 0x798bf8, .86)
  const lantern = new PointLight(0xff904d, 13, 9)
  lantern.position.set(0, 3, 1.5)
  scene.add(key, rim, ambient, lantern)
  const box = new BoxGeometry()
  const stone = new MeshLambertMaterial({ color: 0x765490 })
  const coral = new MeshStandardMaterial({ color: 0xe68065, roughness: .48 })
  const floor = new MeshStandardMaterial({ color: 0x26508d, roughness: .19, metalness: .16 })
  const brass = new MeshStandardMaterial({ color: 0xe8a942, metalness: .48, roughness: .27 })
  const fire = new MeshBasicMaterial({ color: new Color(4.5, 1.35, .29) })
  const ice = new MeshBasicMaterial({ color: new Color(.15, 2.1, 3.2) })
  function slab<T extends Material>(material: T, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new Mesh(box, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const water = slab(floor, 0, -.12, -6, 7.1, .24, 42)
  water.castShadow = false
  const hoop = new TorusGeometry(1, .035, 8, 96)
  const gem = new IcosahedronGeometry(.78)
  const arch = new TorusGeometry(4, .44, 8, 48, Math.PI)
  const lamp = new IcosahedronGeometry(.27)
  for (const sign of [-1, 1]) {
    slab(stone, 8.5 * sign, -.18, -6, 10, .45, 42)
    slab(ice, 3.52 * sign, .04, -6, .05, .06, 42)
  }
  for (let i = 0; i < 8; i++) {
    const z = 5 - i * 4.5
    for (const sign of [-1, 1]) {
      const x = sign * 4
      slab(i % 2 ? stone : coral, x, 1.6, z, .77, 3.2, .82)
      slab(brass, x, 3.18, z, 1, .22, 1)
      slab(stone, x, .37, z, 1.12, .74, 1.12)
      const glow = new Mesh(lamp, i % 2 ? ice : fire)
      glow.position.set(x - sign * .48, 1.87, z + .37)
      scene.add(glow)
    }
    const arc = new Mesh(arch, i % 2 ? stone : coral)
    arc.position.set(0, 3.21, z)
    arc.castShadow = true
    scene.add(arc)
  }
  const dais = new Mesh(new CylinderGeometry(1.59, 2.1, .64, 12), coral)
  dais.position.y = .3
  dais.receiveShadow = true
  const band = new Mesh(hoop, ice)
  band.rotation.x = Math.PI / 2
  band.scale.setScalar(1.62)
  band.position.y = .62
  const dial = new Group()
  const jewel = new Mesh(gem, brass)
  jewel.castShadow = true
  dial.add(jewel)
  for (let i = 0; i < 4; i++) {
    const ring = new Mesh(hoop, i === 1 ? fire : i === 3 ? ice : brass)
    ring.rotation.set(i * .83 + .12, i * .38, 0)
    ring.scale.setScalar(1.06 + i * .22)
    const satellite = new Mesh(lamp, i % 2 ? fire : ice)
    satellite.position.x = 1
    satellite.scale.setScalar(.51)
    ring.add(satellite)
    dial.add(ring)
  }
  const sky = new Mesh(new SphereGeometry(84, 32, 18),
    new MeshBasicMaterial({ color: 0xff8767, side: BackSide, fog: false, depthWrite: false }))
  const star = new Mesh(new SphereGeometry(4.4, 36, 24),
    new MeshBasicMaterial({ color: new Color(8, 5, 2), fog: false, depthWrite: false }))
  sky.renderOrder = -2
  star.renderOrder = -1
  const sun = { color: new Color(1.5, .76, .35), direction: new Vector3(), strength: 1 }
  scene.add(sky, star, dial, dais, band)
  function pose(aspect: number, time: number, amount: number) {
    camera.aspect = aspect
    camera.fov = aspect > 1.2 ? 49 : 62
    camera.position.set(Math.sin(time * .62) * 1.17 + amount - .5, 1.75 + amount * 1.42, 8.6)
    camera.lookAt(0, 2.4, -.5)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    dial.position.y = 2.64 + .14 * Math.sin(time * 1.2)
    dial.rotation.set(.32, time * .65 + amount * 2.5, .3)
    sky.position.copy(camera.position)
    sun.direction.set(.44 * (amount - .5), .12, -1).normalize()
    star.position.copy(camera.position).addScaledVector(sun.direction, 65)
    lantern.intensity = 4 + 30 * amount
  }
  function dispose() {
    for (const item of [box, hoop, arch, gem, lamp, dais.geometry, sky.geometry, star.geometry,
      sky.material, star.material, floor, stone, coral, brass, fire, ice]) item.dispose()
  }
  return { scene, camera, sky, star, key, ambient, lantern, floor, water, stone, dais, dial, sun, pose, dispose }
}

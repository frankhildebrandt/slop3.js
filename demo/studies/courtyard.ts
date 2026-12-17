import {
  BackSide, BoxGeometry, Color, DirectionalLight, FogExp2, HemisphereLight, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PointLight, Scene, SphereGeometry, Vector3,
} from 'three'
import { arcade } from './arcade.js'
import { paintCourt, dusk } from './courtyard-paint.js'
import { orrery, pedestal } from './orrery.js'

/** One shared, linear HDR scene so the passes can be compared at the same aperture and depth. */
export function courtyard(renderer: { shadowMap: { enabled: boolean } }) {
  const scene = new Scene()
  scene.fog = new FogExp2(0x51395f, .033)
  const camera = new PerspectiveCamera(50, 1, .1, 120)
  const key = new DirectionalLight(0xffdeb0, 3.64)
  key.position.set(8, 10, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 34 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = .028
  key.shadow.bias = -.00025
  renderer.shadowMap.enabled = true
  const rim = new DirectionalLight(0x4bbcff, 3.2)
  rim.position.set(-5, 1, -6)
  const ambient = new HemisphereLight(0xcfdcff, 0x9ca5fc, .72)
  const lantern = new PointLight(0xff8a36, 11, 8)
  lantern.position.set(-.6, 2.85, 1.81)
  scene.add(key, rim, ambient, lantern)
  for (const side of [-1, 1]) {
    const fill = new PointLight(0xff982e, 10, 5)
    fill.position.set(side * 3.02, 1.95, .5)
    scene.add(fill)
  }

  const finishes = paintCourt()
  const { stone, floor } = finishes
  const water = new Mesh(new BoxGeometry(), floor)
  water.scale.set(7.1, .24, 42)
  water.position.set(0, -.12, -6)
  const dial = orrery(finishes)
  const dais = pedestal(finishes)
  scene.add(...arcade(finishes).children, water, dial, dais)
  scene.traverse(child => {
    if (!(child instanceof Mesh)) return
    child.receiveShadow = true
    child.castShadow = child !== water
  })

  const sky = new Mesh(new SphereGeometry(84, 64, 32),
    new MeshBasicMaterial({ map: dusk(), side: BackSide, fog: false, depthWrite: false }))
  const star = new Mesh(new SphereGeometry(3.77, 36, 24),
    new MeshBasicMaterial({ color: new Color(9, 5, 2), fog: false, depthWrite: false }))
  sky.renderOrder = -2
  star.renderOrder = -1
  const sun = { color: new Color(1.5, .76, .35), direction: new Vector3(), strength: 1 }
  scene.add(sky, star)

  function pose(aspect: number, time: number, amount: number) {
    camera.aspect = aspect
    camera.fov = 48 + 14 * Math.max(0, 1.32 - aspect)
    camera.position.set(Math.sin(time * .62) * 1.17 + amount - .5, 1.75 + amount * 1.42, 8.6)
    camera.lookAt(0, 2.36, -.5)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    dial.position.y = 2.64 + .14 * Math.sin(time * 1.2)
    dial.rotation.set(.32, time * .65 + amount * 2.5, .3)
    sky.position.copy(camera.position)
    sun.direction.set(.69 * (amount - .5), .139, -1).normalize()
    star.position.copy(camera.position).addScaledVector(sun.direction, 65)
    lantern.intensity = 4 + 17 * amount
    floor.normalMap!.offset.y = time * .045
  }

  function dispose() {
    key.shadow.dispose()
    scene.traverse(child => { if (child instanceof Mesh) child.geometry.dispose() })
    for (const map of [floor.map, floor.normalMap, stone.map, stone.normalMap, sky.material.map]) map?.dispose()
    for (const material of [...Object.values(finishes), sky.material, star.material]) material.dispose()
  }
  return { scene, camera, sky, star, key, ambient, lantern, floor, water, stone, dais, dial, sun, pose, dispose }
}

import { BackSide, Mesh, MeshBasicNodeMaterial, SphereGeometry, TorusKnotGeometry } from 'three/webgpu'
import { color, float, mix, positionGeometry, smoothstep, uniform } from 'three/tsl'
import { skyFinish } from '../../examples/three-sky-probe.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

/** Three surfaces share one cubemap. The narrow light strips reveal the blur in the lower mip levels. */
export default async function skyProbe(demo: DemoContext) {
  const { scene, camera, renderer, render, animate, hdr } = await view(demo, 9.2, 4)
  demo.signal.throwIfAborted()
  const capture = skyFinish(hdr)
  const sky = new MeshBasicNodeMaterial({ side: BackSide })
  const turn = uniform(0)
  const normal = positionGeometry.normalize()
  const x = normal.x.mul(turn.cos()).add(normal.z.mul(turn.sin()))
  const horizon = mix(color(0x231249), color(0x4d9cff), smoothstep(-.2, .8, normal.y))
  const sunset = mix(horizon, color(0xff752b), smoothstep(.1, .7, x))
  const strip = smoothstep(.8, 1, x.mul(14).add(normal.y.mul(4)).cos())
  sky.colorNode = sunset.add(strip.mul(1.6)).add(smoothstep(.86, 1, normal.y))
  const roughness = uniform(.25)
  const finishes = [capture.finish(float(0)), capture.finish(roughness), capture.finish(float(1))]
  const sphere = new SphereGeometry(.94, 64, 40)
  const knot = new TorusKnotGeometry(1, .34, 200, 32)
  const core = new Mesh(knot, finishes[1])
  for (const side of [-1, 1]) {
    const ball = new Mesh(sphere, finishes[side + 1])
    ball.position.x = side * 3.15
    scene.add(ball)
  }
  scene.add(core)
  demo.onDispose(() => {
    sphere.dispose()
    knot.dispose()
    for (const finish of finishes) finish.dispose()
    sky.dispose()
    capture.dispose()
  })
  const blur = demo.slider('Roughness', 0, 1, .25, .01)
  const angle = demo.slider('Sky angle', -180, 180, 32)
  const freeze = demo.toggle('Freeze capture', false)
  let captures = 0, seconds = 0, lastAngle = angle()
  animate(dt => {
    seconds += dt
    turn.value = angle() * Math.PI / 180 + seconds * .35
    roughness.value = blur()
    if (!freeze() || !captures) {
      if (lastAngle !== angle()) capture.invalidate()
      lastAngle = angle()
      if (capture.update(renderer, sky, camera, seconds)) captures++
    }
    render()
    demo.stats({ Captures: captures, 'Cube faces': 6, 'Shared finishes': finishes.length })
  })
}

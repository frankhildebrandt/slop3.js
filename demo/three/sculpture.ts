import {
  Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshPhongMaterial,
  OrthographicCamera, Scene, SphereGeometry, TorusGeometry, TorusKnotGeometry, WebGLRenderer,
} from 'three'
import { Stripes } from '../../examples/three-shader-feature.js'
import type { Demo } from '../context.js'
import { exposure, lens } from './lens.js'

type Mode = 'stripes' | 'lens' | 'meter'

/** A spinning enamel knot, its satellites and a pulsing lamp for the spot meter. */
function orbit(mode: Mode) {
  const group = new Group()
  const enamel = new MeshPhongMaterial({
    color: mode === 'lens' ? 0x74e5ff : mode === 'meter' ? 0xed663c : 0xfff1c7,
    specular: 0xa9e5ed, shininess: 42,
  })
  const brass = new MeshPhongMaterial({ color: 0xf9aa4a, specular: 0xffefe1, shininess: 28 })
  const lamp = new MeshPhongMaterial({
    color: 0xffb33b, emissive: 0xc9680f, specular: 0xfffaea, shininess: 19,
  })
  const center = new SphereGeometry(.35, 48, 32)
  const shape = mode === 'meter' ? new TorusGeometry(1.02, .26, 48, 160)
    : new TorusKnotGeometry(.77, .225, 288, 36, 2, mode === 'lens' ? 5 : 3)
  const hoop = new TorusGeometry(1.62, .018, 12, 180)
  const knot = new Mesh(shape, enamel)
  group.add(knot, new Mesh(center, lamp))
  for (let i = 0; i < 3; i++) {
    const ring = new Mesh(hoop, brass)
    ring.rotation.set(.88 + i * .2, .12, 0, 'ZXY')
    ring.rotation.z = i * Math.PI / 3
    const orb = new Mesh(center, i === 2 ? lamp : enamel)
    orb.scale.setScalar(.31 + i * .08)
    orb.position.x = i === 1 ? -1.62 : 1.62
    ring.add(orb)
    group.add(ring)
  }
  return {
    group, knot, lamp, enamel,
    dispose() {
      for (const resource of [center, shape, hoop, enamel, brass, lamp]) resource.dispose()
    },
  }
}

export function sculpture(mode: Mode): { default: Demo } {
  return { default(demo) {
    const { canvas } = demo
    const context = canvas.getContext('webgl2', { alpha: false, antialias: true })
    if (!context) throw new Error('WebGL 2 unavailable.')
    if (mode === 'meter' && !context.getExtension('EXT_color_buffer_float')
      && !context.getExtension('EXT_color_buffer_half_float')) throw new Error('The meter needs a half-float render target.')
    const gl = new WebGLRenderer({ canvas, context, antialias: true })
    demo.onDispose(() => gl.dispose())

    const art = orbit(mode)
    demo.onDispose(art.dispose)
    const scene = new Scene()
    scene.background = new Color(mode === 'meter' ? 0x151429 : 0x081935)
    const key = new DirectionalLight(0xffead7, 2.2)
    key.position.set(4, 6, 4)
    const edge = new DirectionalLight(mode === 'lens' ? 0xff1c76 : 0x2fdff9, 4)
    edge.position.set(-4, 2, -3)
    scene.add(art.group, key, edge, new HemisphereLight(0xe7f8ff, 0x675ba5, .98))
    const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 25)
    camera.position.z = 8
    const feature = new Stripes()
    const stripes = mode === 'stripes' && demo.toggle('Enamel stripes', true)
    if (stripes) feature.apply(art.enamel)
    const pass = mode === 'lens' ? lens(demo) : mode === 'meter' ? exposure(demo) : undefined
    const tilt = demo.slider('Inclination', -65, 65, mode === 'meter' ? -14 : 19)
    const speed = demo.slider('Spin', 0, 100, 46)
    const power = mode === 'meter' && demo.slider('Lamp power', 0, 100, 68)
    let w = 0, h = 0
    demo.frame((_, time) => {
      if (w !== canvas.width || h !== canvas.height) {
        w = canvas.width
        h = canvas.height
        gl.setSize(w, h, false)
        pass?.target.setSize(w, h)
        const unit = 2.06 / Math.min(w, h)
        camera.right = w * unit
        camera.left = -camera.right
        camera.top = h * unit
        camera.bottom = -camera.top
        camera.updateProjectionMatrix()
      }
      if (stripes) feature.set(stripes())
      const angle = (time + 1) * speed() * .009 + (mode === 'meter' ? .34 : .0)
      art.group.rotation.set(tilt() * Math.PI / 180, .16, angle + .31)
      art.knot.rotation.y = mode === 'meter' ? .43 * Math.sin(angle * 3) : angle * .83
      if (power) {
        const intensity = .05 + .0095 * power() * (.52 - .48 * Math.cos(time * 1.9))
        art.lamp.color.setRGB(intensity, intensity * .42, intensity * .18)
        art.lamp.emissive.setRGB(.35 * intensity, .16 * intensity, .027 * intensity)
        key.intensity = .36 + intensity * 3.8
      }
      gl.setRenderTarget(pass?.target ?? null)
      gl.render(scene, camera)
      pass?.show(gl, time)
      demo.stats({ API: 'WebGL 2', Passes: mode === 'meter' ? 3 : pass ? 2 : 1, Meshes: 8 })
    })
  } }
}

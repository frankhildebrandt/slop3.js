import { Mesh, MeshBasicNodeMaterial, PlaneGeometry } from 'three/webgpu'
import { mix, uv, vec2, vec3 } from 'three/tsl'
import { field } from '../../examples/three-render-uniforms.js'
import type { DemoContext } from '../context.js'
import { view } from '../gpu/three.js'

export default async function preview(demo: DemoContext) {
  const stage = await view(demo, 4, 2.6)
  const amount = demo.slider('Amplitude', .15, 2, 1, .05)
  const position = demo.slider('Origin', .1, .9, .4, .01)
  const wave = field(amount)
  const material = new MeshBasicNodeMaterial()
  const r = uv().sub(wave.center).mul(vec2(1.54, 1)).length()
  const foam = r.mul(61).cos().mul(.48).add(.5).pow(2).mul(wave.amplitude)
  material.colorNode = mix(vec3(.012, .018, .11), vec3(.16, .88, 1), foam).add(vec3(.6, .2, .08).mul(r))
  const sheet = new Mesh(new PlaneGeometry(4, 2.6), material)
  stage.scene.add(sheet)
  demo.onDispose(() => { sheet.geometry.dispose(); material.dispose() })
  demo.frame(() => {
    if (wave.center.value.x !== position()) wave.move(position())
    stage.render()
    demo.stats({ Amplitude: wave.amplitude.value, Origin: wave.center.value.x })
  }, 'on-demand')
}

import { Mesh, ShaderMaterial } from 'three'
import { textureSlot } from 'slop3.js/three/screen-pass'
import { glass } from '../../examples/three-webgl-mirror.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, camera, scene, water, sky, width, height }) => {
    const mirror = glass(0, width)
    mirror.setSize(width, height)
    const source = textureSlot()
    const shade = new ShaderMaterial({
      uniforms: { source, mirrorMatrix: { value: mirror.matrix } },
      vertexShader: `
        uniform mat4 mirrorMatrix;
        varying vec4 projected;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.);
          projected = mirrorMatrix * world;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        uniform sampler2D source;
        varying vec4 projected;
        void main() {
          vec3 echo = texture2DProj(source, projected).rgb;
          gl_FragColor = vec4(mix(vec3(.02, .08, .3), echo, .82), 1.);
        }
      `,
    })
    const surface = new Mesh(water.geometry, shade)
    surface.position.copy(water.position)
    surface.scale.copy(water.scale)
    scene.add(surface)
    return {
      prepare(_, time, enabled) {
        surface.visible = false
        water.visible = !enabled
        if (!enabled) return mirror.invalidate()
        source.value = mirror.capture(gl, scene, camera, sky, time, true)?.texture ?? null
        surface.visible = Boolean(source.value)
      },
      dispose() {
        surface.removeFromParent()
        water.visible = true
        shade.dispose()
        mirror.dispose()
      },
    }
  })
}

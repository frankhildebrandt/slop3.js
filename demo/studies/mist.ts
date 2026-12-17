import { Color, DataTexture, LinearFilter, RepeatWrapping, Vector2 } from 'three'
import { fog } from '../../examples/webgl-volume-fog.js'
import { shafts } from '../../examples/three-volume-fog.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'
import { curve } from './curve.js'

function noiseTile(size: number) {
  const values = new Uint8Array(size ** 2 * 4)
  for (let i = 0; i < size * size; i++) {
    const u = (i % size) / size * 2 * Math.PI
    const v = Math.floor(i / size) / size * 2 * Math.PI
    const wave = Math.sin(u * 3 + v * 2) + .71 * Math.cos(v * 7 - u) + .6 * Math.sin(v * 11 + u * 7)
    values[4 * i] = 128 + wave * 52
  }
  const tile = new DataTexture(values, size, size)
  tile.wrapS = tile.wrapT = RepeatWrapping
  tile.magFilter = tile.minFilter = LinearFilter
  tile.needsUpdate = true
  return tile
}

const shader = /* glsl */ `
  uniform highp sampler2D tDepth;
  uniform mat4 cameraProjectionInverse;
  uniform mat4 cameraWorld;
  uniform sampler2D groundMistFloor;
  uniform sampler2D groundMistPattern;
  uniform vec3 groundMistColor;
  uniform vec2 groundMistOrigin;
  uniform vec2 groundMistDrift;
  uniform float groundMistAmount;
  const float daylight = .86;

  ${fog(48, false)}

  vec3 convertColor(vec3 rgb) {
    vec4 view = cameraProjectionInverse * vec4(vUv * 2. - 1., texture2D(tDepth, vUv).r * 2. - 1., 1.);
    vec3 ray = mat3(cameraWorld) * (view.xyz / view.w);
    return compositeVolumeFog(rgb, cameraWorld[3].xyz, ray);
  }
`

export function mist(demo: DemoContext, uniformStudy: boolean) {
  const steps = demo.slider('Integration steps', 1, 16, 11)
  exhibit(demo, ({ gl, input, output, view }) => {
    const weather = shafts(steps())
    const floor = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
    floor.needsUpdate = true
    const tile = noiseTile(64)
    const drift = new Vector2()
    const amount = { value: 1.7 }
    const transform = curve(gl, input, output, shader, {
      ...view.uniforms, ...weather.uniforms,
      groundMistFloor: { value: floor }, groundMistPattern: { value: tile },
      groundMistColor: { value: new Color(.53, .9, 1.7) }, groundMistAmount: amount,
      groundMistOrigin: { value: new Vector2(-24, -28) }, groundMistDrift: { value: drift },
    })
    return {
      draw(value, time) {
        drift.set(time, time * .24)
        weather.update(steps(), uniformStudy ? value * .57 : 1)
        amount.value = uniformStudy ? 2 : 2.8 * value
        return transform.render()
      },
      dispose() {
        transform.dispose()
        tile.dispose()
        floor.dispose()
        weather.dispose()
      },
    }
  }, uniformStudy ? 'Exposure' : 'Density')
}

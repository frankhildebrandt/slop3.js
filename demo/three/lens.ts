import { ScreenPainter, screenMaterial } from 'slop3.js/three/screen-pass'
import { WebGLRenderTarget, type WebGLRenderer } from 'three'
import { splitLens } from '../../examples/three-screen-pass.js'
import { lightMeter } from '../../examples/three-temporal-value.js'
import type { DemoContext } from '../context.js'

export function lens(demo: DemoContext) {
  const split = splitLens()
  const target = new WebGLRenderTarget(1, 1, { samples: 4 })
  const amount = demo.slider('RGB separation', 0, 100, 36)
  split.image.value = target.texture
  demo.onDispose(() => {
    split.material.dispose()
    split.painter.dispose()
    target.dispose()
  })
  return {
    target,
    show(gl: WebGLRenderer) {
      split.amount.value = amount() * .0014
      split.painter.draw(gl, split.material, null)
    },
  }
}

export function exposure(demo: DemoContext) {
  const target = new WebGLRenderTarget(1, 1, { samples: 4 })
  const image = { value: target.texture }
  const meter = lightMeter(image)
  const gain = { value: meter.texture }
  const strength = { value: 1 }
  const painter = new ScreenPainter()
  const mix = demo.slider('Eye adaptation', 0, 100, 72)
  const print = screenMaterial('Adapted image', /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D image;
    uniform sampler2D gain;
    uniform float strength;
    void main() {
      float factor = mix(1., texture2D(gain, vec2(.5)).r, strength);
      vec3 color = texture2D(image, vUv).rgb * factor;
      gl_FragColor = vec4(color / (1. + .52 * color), 1.);
      #include <colorspace_fragment>
    }
  `, { image, gain, strength })
  demo.onDispose(() => {
    print.dispose()
    painter.dispose()
    meter.dispose()
    target.dispose()
  })
  return {
    target,
    show(gl: WebGLRenderer, time: number) {
      strength.value = mix() * .01
      meter.update(gl, time)
      gain.value = meter.texture
      painter.draw(gl, print, null)
    },
  }
}

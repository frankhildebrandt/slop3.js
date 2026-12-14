import { ScreenPainter, screenMaterial, textureSlot } from 'slop3.js/three/screen-pass'

export function splitLens() {
  const image = textureSlot()
  const amount = { value: .025 }
  const material = screenMaterial('Split lens', `
    uniform sampler2D image;
    uniform float amount;
    varying vec2 vUv;
    void main() {
      vec2 offset = (vUv - .5) * amount;
      gl_FragColor = vec4(texture2D(image, vUv + offset).r,
        texture2D(image, vUv).g, texture2D(image, vUv - offset).b, 1.);
      #include <colorspace_fragment>
    }
  `, { image, amount })
  const painter = new ScreenPainter()
  return { painter, material, image, amount }
}

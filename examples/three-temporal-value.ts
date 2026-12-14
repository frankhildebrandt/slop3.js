import { TemporalValue } from 'slop3.js/three/temporal-value'
import type { Texture } from 'three'

export function lightMeter(image: { value: Texture | null }) {
  return new TemporalValue('Light meter', `
    uniform sampler2D image;
    float measureTarget() {
      vec3 light = texture2D(image, vec2(.5)).rgb;
      return .46 / max(.09, dot(light, vec3(.2126, .7152, .0722)));
    }
  `, { image }, 1.6, 4.2)
}

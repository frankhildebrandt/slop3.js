import { ScreenLight, type ScreenWeather } from 'slop3.js/post/webgpu-atmosphere'
import type { PerspectiveCamera, TextureNode } from 'three/webgpu'

export function shafts(color: TextureNode, depth: TextureNode) {
  const light = new ScreenLight({ screenReflections: 'on', volumetricLight: 'dense' })
  return {
    color: light.apply(color, depth, color.rgb),
    update: (camera: PerspectiveCamera, weather: ScreenWeather) => light.update(camera, weather),
    dispose: () => light.dispose(),
  }
}

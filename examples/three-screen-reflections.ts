import { ScreenReflections } from 'slop3.js/three/screen-reflections'
import type { FrameHistory } from 'slop3.js/post/frame-history'
import type { MeshStandardMaterial } from 'three'

export function mirror(history: FrameHistory, surface: MeshStandardMaterial) {
  const reflections = new ScreenReflections(history.uniforms)
  reflections.apply(surface)
  reflections.set(true)
  return reflections
}

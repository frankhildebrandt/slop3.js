import { paintCreases, withHairSheen } from 'slop3.js/three/surface-paint'
import type { WebGLProgramParametersWithUniforms } from 'three'

export function brushed(shader: WebGLProgramParametersWithUniforms, strength: number) {
  paintCreases(shader, strength, 0x744562)
  shader.fragmentShader = withHairSheen(shader.fragmentShader, 'vMapUv.y < .65', .85)
}

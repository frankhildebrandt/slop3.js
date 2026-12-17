import { torchFlameGlsl, torchGlowGlsl } from '../webgl/torch-flame.js'
import { AdditiveBlending, Group, Mesh, PlaneGeometry, ShaderMaterial } from 'three'

interface Clock { value: number }

const billboard = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    center.xy += position.xy * length(modelMatrix[0].xyz);
    gl_Position = projectionMatrix * center;
  }
`

const flameShader = `
  uniform float time;
  uniform float seed;
  varying vec2 vUv;
  ${torchFlameGlsl}
  void main() {
    gl_FragColor = s3TorchFlame(vUv, time, seed);
  }
`

const glowShader = `
  uniform float time;
  uniform float seed;
  varying vec2 vUv;
  ${torchGlowGlsl}
  void main() {
    gl_FragColor = s3TorchGlow(vUv, time, seed);
  }
`

function layer(width: number, height: number, lift: number, fragmentShader: string, seed: number, order: number,
  clock: Clock, name: string) {
  const geometry = new PlaneGeometry(width, height).translate(0, height / 2 - lift, 0)
  const material = new ShaderMaterial({
    name,
    uniforms: { time: clock, seed: { value: seed } }, vertexShader: billboard, fragmentShader,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  })
  const mesh = new Mesh(geometry, material)
  mesh.renderOrder = order
  mesh.frustumCulled = false
  return mesh
}

/**
 * Billboarded torch flame with a soft halo. The flame body is shaped and animated in the shader.
 * `seed` desynchronizes neighbouring torches.
 */
export function torchFlame(seed = 0, clock: Clock = { value: 0 }, bodyName = 'flame', glowName = 'glow') {
  const flame = new Group()
  flame.name = bodyName
  const body = layer(.15, .27, .03, flameShader, seed, 2, clock, bodyName)
  flame.add(layer(.46, .46, .14, glowShader, seed, 1, clock, glowName), body)
  return flame
}

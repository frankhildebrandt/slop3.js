import { Color, DepthTexture, Matrix4, RenderTarget, Vector3 } from 'three/webgpu'
import type { Node, PerspectiveCamera, TextureNode } from 'three/webgpu'
import { getViewPosition, mix, screenCoordinate, uniform, uv, vec3, wgslFn } from 'three/tsl'
import { mirrorRayWgsl } from '../webgpu/screen-reflections.js'
import { sunMistWgsl } from '../webgpu/volumetric-light.js'
import { dataTexture } from '../three/render-uniforms.js'
import type { PostSun } from './frame-view.js'
import type { HazeLevel, SunShadow } from './volumetric-light.js'

export interface ScreenEffects {
  screenReflections: 'off' | 'on'
  volumetricLight: HazeLevel
}

export interface ScreenWeather {
  sun: PostSun
  shadow: SunShadow | null
  wetness: number
  mist: number
}

const shafts = /* @__PURE__ */ wgslFn<Node[]>(sunMistWgsl)
const screenMirror = /* @__PURE__ */ wgslFn<Node[]>(mirrorRayWgsl)

/** Use the world camera's matrices, since the renderer switches to an orthographic quad for post effects. */
export class ScreenLight {
  private readonly projection = uniform(new Matrix4())
  private readonly inverse = uniform(new Matrix4())
  private readonly world = uniform(new Matrix4())
  private readonly shadowMatrix = uniform(new Matrix4())
  // A standalone depth texture inherits the active canvas MSAA count in Three.js.
  private readonly fallback = new RenderTarget(1, 1, { depthTexture: new DepthTexture(1, 1) })
  private readonly shadow = dataTexture(this.fallback.depthTexture!)
  private readonly active = uniform(0)
  private readonly light = uniform(new Color())
  private readonly sun = uniform(new Vector3())
  private readonly density = uniform(0)
  private readonly wetness = uniform(0)

  constructor(private readonly effects: ScreenEffects) {}

  update(camera: PerspectiveCamera, frame: ScreenWeather) {
    this.projection.value.copy(camera.projectionMatrix)
    this.inverse.value.copy(camera.projectionMatrixInverse)
    this.world.value.copy(camera.matrixWorld)
    this.sun.value.copy(frame.sun.direction)
    this.light.value.copy(frame.sun.color).multiplyScalar(frame.sun.strength * 1.2)
    this.density.value = (this.effects.volumetricLight === 'dense' ? .011 : .0045) * (1 + frame.mist * 3)
    this.wetness.value = frame.wetness
    this.active.value = Number(!!frame.shadow)
    this.shadow.value = frame.shadow?.map ?? this.fallback.depthTexture!
    if (frame.shadow) this.shadowMatrix.value.copy(frame.shadow.matrix)
  }

  apply(color: TextureNode, depth: TextureNode, input: Node<'vec3'>) {
    const view = getViewPosition(uv(), depth.r, this.inverse)
    let result = input
    if (this.effects.screenReflections === 'on') {
      const hit = screenMirror(view, this.world, this.projection, this.inverse, this.wetness, color, depth) as Node<'vec4'>
      result = mix(result, hit.rgb, hit.a)
    }
    if (this.effects.volumetricLight !== 'off') {
      result = result.add(vec3(shafts(view, this.world, this.light, this.sun, this.density, screenCoordinate.xy,
        this.shadow, this.shadowMatrix, this.active)))
    }
    return result
  }

  dispose() {
    this.fallback.depthTexture?.dispose()
    this.fallback.dispose()
  }
}

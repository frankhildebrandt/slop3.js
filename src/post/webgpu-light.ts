import type { Node } from 'three/webgpu'
import { wgslFn } from 'three/tsl'
import { combineLightWgsl } from '../webgpu/bilateral-upsample.js'
import { surfaceLightWgsl } from '../webgpu/screen-light.js'
import { sunLensWgsl } from '../webgpu/sun-shafts.js'

export interface LightEffects {
  ambientOcclusion: 'off' | 'medium' | 'high' | 'ultra'
  indirectLight: 'off' | 'on' | 'strong'
  contactShadows: 'off' | 'on'
}

export interface SunEffects {
  lightShafts: 'off' | 'on'
  lensFlare: 'off' | 'on'
}

/** Select the taps and active lighting terms once when constructing the post chain. */
export function localLight(fx: LightEffects) {
  return wgslFn<Node[]>(surfaceLightWgsl({
    samples: { off: 8, medium: 8, high: 12, ultra: 16 }[fx.ambientOcclusion],
    occlusion: fx.ambientOcclusion !== 'off',
    bounce: fx.indirectLight === 'on' ? 'soft' : fx.indirectLight,
    contacts: fx.contactShadows === 'on',
  }))
}

export const combineLight = /* @__PURE__ */ wgslFn<Node[]>(combineLightWgsl)

export function sunLens(fx: SunEffects) {
  return wgslFn<Node[]>(sunLensWgsl({ shafts: fx.lightShafts === 'on', flare: fx.lensFlare === 'on' }))
}

import { ACESFilmicToneMapping, AgXToneMapping, NeutralToneMapping, SRGBColorSpace } from 'three/webgpu'
import type { Node, TextureNode } from 'three/webgpu'
import { float, mix, toneMapping, uv, vec2, vec3, vec4, wgslFn, workingToColorSpace } from 'three/tsl'
import { whiteBalanceWgsl, nightVisionWgsl, displayGradeWgsl } from '../webgpu/color-balance.js'
import { analogFilmWgsl, tealOrangeWgsl, bleachBypassWgsl, nordicFilmWgsl } from '../webgpu/film-stock.js'
import { filmGrainWgsl } from '../webgpu/film-grain.js'
import { lensShiftWgsl, vignetteWgsl } from '../webgpu/radial-lens.js'
import { sharpenWgsl } from '../webgpu/sharpen.js'

export const curves = { filmic: ACESFilmicToneMapping, natural: AgXToneMapping, neutral: NeutralToneMapping } as const
export interface ColorSettings {
  exposure: number
  whiteBalance: number
  imageLook: keyof typeof curves
  saturation: number
  contrast: number
}

export interface ColorEffects {
  chromaticAberration: 'on' | 'off'
  nightVision: 'on' | 'off'
  filmLook: keyof typeof stocks | 'off'
  vignette: 'on' | 'off'
}

export interface DisplayEffects {
  sharpening: 'off' | 'light' | 'strong'
  filmGrain: 'on' | 'off'
}

const stocks = {
  analog: /* @__PURE__ */ wgslFn<Node[]>(analogFilmWgsl),
  tealOrange: /* @__PURE__ */ wgslFn<Node[]>(tealOrangeWgsl),
  bleach: /* @__PURE__ */ wgslFn<Node[]>(bleachBypassWgsl),
  nordic: /* @__PURE__ */ wgslFn<Node[]>(nordicFilmWgsl),
}
const shiftAt = /* @__PURE__ */ wgslFn<Node[]>(lensShiftWgsl)
const vignette = /* @__PURE__ */ wgslFn<Node[]>(vignetteWgsl)
const whiteBalance = /* @__PURE__ */ wgslFn<Node[]>(whiteBalanceWgsl)
const nightVision = /* @__PURE__ */ wgslFn<Node[]>(nightVisionWgsl)
const displayGrade = /* @__PURE__ */ wgslFn<Node[]>(displayGradeWgsl)
const sharpen = /* @__PURE__ */ wgslFn<Node[]>(sharpenWgsl)
const grain = /* @__PURE__ */ wgslFn<Node[]>(filmGrainWgsl)

/** Composite the foreground overlay, then perform exposure, white balance, tone mapping and display grading. */
export function grade(scene: TextureNode, foreground: TextureNode | undefined, s: ColorSettings, fx: ColorEffects,
  aspect: number, exposure: Node<'float'>) {
  const sample = (at: Node<'vec2'>) => {
    const world = scene.sample(at).rgb
    if (!foreground) return world
    const layer = foreground.sample(at)
    return mix(world, layer.rgb, layer.a)
  }
  const shift = vec2(shiftAt(uv(), float(.012)))
  const rgb = fx.chromaticAberration === 'on'
    ? vec3(sample(uv().add(shift)).r, sample(uv()).g, sample(uv().sub(shift)).b) : sample(uv())
  let color = rgb.mul(exposure).mul(2 ** s.exposure)
  if (s.whiteBalance) color = vec3(whiteBalance(color, float(s.whiteBalance)))
  if (fx.nightVision === 'on') color = vec3(nightVision(color))
  const mapped = toneMapping(curves[s.imageLook], 1, vec4(color, 1))
  const display = vec4(workingToColorSpace(mapped, SRGBColorSpace)).rgb
  const look = fx.filmLook === 'off' ? display : vec3(stocks[fx.filmLook](display))
  const contrast = vec3(displayGrade(look, float(s.saturation), float(s.contrast)))
  return fx.vignette === 'off' ? contrast : contrast.mul(float(vignette(uv(), float(aspect), float(.55))))
}

/** Contrast adaptive sharpening avoids ringing by damping the lobe around bright or dark edges. */
export function present(image: TextureNode, fx: DisplayEffects, time: Node<'float'>, width: number, height: number) {
  let color = image.rgb
  if (fx.sharpening !== 'off') {
    const x = vec2(1 / width, 0), y = vec2(0, 1 / height)
    const n = image.sample(uv().add(y)).rgb, s = image.sample(uv().sub(y)).rgb
    const e = image.sample(uv().add(x)).rgb, w = image.sample(uv().sub(x)).rgb
    color = vec3(sharpen(color, n, s, e, w, float(fx.sharpening === 'strong' ? 5.3 : 6.65)))
  }
  return vec3(grain(color, uv().mul(vec2(width, height)), time, float(fx.filmGrain === 'on' ? .045 : 1 / 255)))
}

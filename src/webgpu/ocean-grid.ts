import { fieldSize, level } from './field-layout.js'

type Range = readonly [number, number]
export interface SwellFade { near: Range; far: Range }

function fade([low, high]: Range, distance: number) {
  const t = Math.max(0, Math.min(1, (distance - low) / (high - low)))
  return t * t * (3 - 2 * t)
}

/** Mirror the displacement envelope on the CPU, using the same validated ranges. */
export function swellVisibility(distance: number, { near, far }: SwellFade) {
  return fade(near, distance) * (1 - fade(far, distance))
}

/** Keep unit cells around the eye. Include oceanWaves().phases and coastDepthWgsl first. */
export function oceanGridWgsl(radius: number, { near, far }: SwellFade) {
  const segments = fieldSize(radius) * 2 + 2
  if (near[0] < 0 || Math.fround(near[0]) >= Math.fround(near[1]) ||
      near[1] > far[0] || Math.fround(far[0]) >= Math.fround(far[1])) {
    throw new RangeError('Expected two ordered, non-overlapping fade ranges.')
  }
  return /* wgsl */ `
  fn displaceWater(pos: vec3f, model: mat4x4f, eye: vec3f, depth: f32, exposure: f32,
      wind: vec2f, phase: vec2f, offset: vec2f, swell: f32, frame: vec2f, offshore: vec2f, blend: f32,
      origin: vec2f, size: vec2f, scale: vec2f, useCoast: f32, chart: texture_2d<f32>, chartSampler: sampler) -> vec3f {
    var p = (model * vec4f(pos, 1.)).xz;
    var local = pos.xz;
    var weight = exposure;
    if (depth < 0.) {
      let span = vec2f(model[0].x, model[2].z);
      let center = model[3].xz;
      let grid = floor(eye.xz) + round(pos.xz * ${segments}.);
      p = select(clamp(grid, center - span * .5, center + span * .5), p, abs(pos.xz) >= vec2f(.5 - .5 / ${segments}.));
      local = (p - center) / span;
      weight *= smoothstep(1., 3., waterColumn(p, depth, origin, size, scale, useCoast, chart, chartSampler));
    }
    let near = seaCrest(seaPhases(seaHeading(p, wind, offset), phase), vec2f(1.));
    let far = seaCrest(seaPhases(seaHeading(frame - p, wind, offshore), phase), vec2f(1.));
    let distanceToEye = distance(p, eye.xz);
    weight *= smoothstep(${level(near[0])}, ${level(near[1])}, distanceToEye) *
      (1. - smoothstep(${level(far[0])}, ${level(far[1])}, distanceToEye));
    return vec3f(local.x, pos.y + mix(near, far, blend) * swell * weight, local.y);
  }
`
}

import { tileUv, type TileRect } from '../tile-layout.js'

/** Compare the normalized edges at shader precision so adjacent tiles can share a boundary. */
function overlaps(a: TileRect, b: TileRect, axis: 0 | 1) {
  return Math.fround(a[axis]) < Math.fround(b[axis] + b[2]) && Math.fround(b[axis]) < Math.fround(a[axis] + a[2])
}

/** Animate two disjoint atlas squares specified as bottom-left UV and width. */
export function emissiveTilesWgsl({ flow, flicker }: { flow: TileRect, flicker: TileRect }) {
  if (overlaps(flow, flicker, 0) && overlaps(flow, flicker, 1)) throw new RangeError('Emissive tiles must not overlap.')
  return /* wgsl */ `
  fn blockGlow(coords: vec2f, clock: f32, rift: f32) -> vec3f {
    let flowUv = ${tileUv(flow)};
    if (all(abs(flowUv - .5) <= vec2f(.501))) {
      let heat = sin(clock * 1.4 + flowUv.x * 6.28318) * sin(clock * .8 - flowUv.y * 6.28318);
      return mix(vec3f(1.), vec3f(1.02, .55, .26), rift) * (1.22 + .28 * heat);
    }
    let flickerUv = ${tileUv(flicker)};
    if (all(abs(flickerUv - .5) <= vec2f(.501))) {
      let draught = sin(clock * 5.3 + flickerUv.x * 17.) * sin(clock * 3.1 - flickerUv.y * 11.);
      let breath = sin(clock * 1.7 + floor(flickerUv.x * 3.) * 2.1);
      return vec3f(1.05 + .3 * draught + .22 * breath);
    }
    return vec3f(1.);
  }
`
}

import { fieldSize, level } from './field-layout.js'
import { tileUv, type TileRect } from '../tile-layout.js'

interface WeatherField {
  grid: number
  waterline: number
  /** Optional dry tile, in bottom-left UV coordinates and width. */
  exclude?: TileRect
}

/** Query a roof grid for shelter. Return frost, wet film, puddle coverage and rain rings. */
export function weatherCoatWgsl({ grid, waterline, exclude }: WeatherField) {
  return /* wgsl */ `
  fn weatherCoat(world: vec3f, n: vec3f, coords: vec2f, sky: f32, clock: f32, rain: f32, wet: f32,
      snow: f32, origin: vec2f, roof: texture_2d<f32>) -> vec4f {
    if (max(wet, snow) <= .015) { return vec4f(0.); }
    let footprint = length(fwidth(world.xz));
    if (n.y < -.05) { return vec4f(0.); }
    ${exclude ? `let skipped = ${tileUv(exclude)};
    if (all(abs(skipped - .5) <= vec2f(.501))) { return vec4f(0.); }` : ''}
    let cell = floor(world.xz - n.xz * .002) - origin;
    let offset = abs((cell + .5) / ${fieldSize(grid)}. - .5);
    let fade = 1. - smoothstep(.35, .49, max(offset.x, offset.y));
    let height = world.y - textureLoad(roof, vec2i(cell), 0).r;
    let exposed = fade * smoothstep(-.96, -.14, height);
    let openSky = mix(smoothstep(.95, .998, sky), smoothstep(-.16, -.02, height), fade);
    var frost = 0.;
    if (snow > .015 && world.y > ${level(waterline)}) {
      let rim = .32 * (1. - abs(n.y)) * smoothstep(.86, .99, fract(world.y - .002));
      let wind = sin(world.x * 1.3 + sin(world.z * 1.9)) * sin(world.z * .9 + world.x * 3.7);
      let amount = smoothstep(.31 + wind * .13, .66 + wind * .13, snow);
      frost = (amount * .93 + snow * .07) * (smoothstep(.42, .9, n.y) + rim) * openSky;
    }
    let damp = wet * exposed * mix(.22, 1., max(n.y, 0.));
    let pools = damp * smoothstep(.91, .998, n.y) * smoothstep(.12, .68,
      sin(world.x * 2.7 + sin(world.z * 3.)) * cos(world.z * 3.7 + world.x) + wet * .18);
    if (exposed == 0. || n.y <= 0. || footprint >= .13) { return vec4f(frost, damp, pools, 0.); }
    let grid = world.xz * 2.6;
    let seed = fract(sin(dot(floor(grid), vec2f(17.31, 51.18))) * 12364.93);
    let age = fract(clock * (1. + seed * 1.7) + seed * 18.4);
    let radius = length(fract(grid) - vec2f(.25 + seed * .5, .75 - seed * .5));
    let ring = 1. - smoothstep(.007, .032 + footprint, abs(radius - age * .45 - .018));
    let drops = ring * exp(-age * 2.4) * step(seed, rain) * (1. - smoothstep(.02, .13, footprint));
    return vec4f(frost, damp, pools, drops * exposed * max(n.y, 0.) * (.25 + pools));
  }
`
}

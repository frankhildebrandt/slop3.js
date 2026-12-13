import { fieldSize } from './field-layout.js'

/** Bend a blade in world space and return the offset from its root plus the local frost weight. */
export function bladeWgsl(grid: number) {
  return /* wgsl */ `
  fn blade(point: vec3f, root: vec3f, shape: vec3f, eye: vec3f, wind: vec2f, time: f32, range: f32,
      snow: f32, origin: vec2f, roof: texture_2d<f32>) -> vec4f {
    var frost = snow;
    if (snow > .015) {
      let cell = floor(root.xz) - origin;
      let border = abs((cell + .5) / ${fieldSize(grid)}. - .5);
      let fade = 1. - smoothstep(.39, .49, max(border.x, border.y));
      let height = root.y - textureLoad(roof, vec2i(cell), 0).r;
      frost *= mix(1., smoothstep(-.16, -.02, height), fade);
    }
    let fade = 1. - smoothstep(range * .67, range, distance(root, eye));
    let axis = vec2f(cos(shape.y), sin(shape.y));
    let gust = sin(dot(root.xz, vec2f(.28, .19)) - time * 1.85) * .55
      + sin(dot(root.xz, vec2f(.65, -.35)) - time * 2.7) * .23;
    let ripple = sin(shape.y * 2. + time * 3.8);
    let tip = point.y * point.y;
    let sway = tip * (vec2f(-axis.y, axis.x) * .18 + wind * 1.35 * (.14 + gust * .37 + ripple * .05));
    let xz = axis * point.x * shape.z + sway * shape.x;
    let lift = point.y * shape.x * (1. - abs(gust) * tip * .07) * (1. - frost * .55);
    return vec4f(vec3f(xz.x, lift, xz.y) * fade, frost);
  }
`
}

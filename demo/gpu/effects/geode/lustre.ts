/** A separable glow at quarter resolution keeps sharp outlines from repeating around the crystals. */
export function blur(horizontal: boolean) {
  return /* wgsl */ `
  @group(0) @binding(1) var source: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let size = ceil(u.size * .25);
    let axis = vec2f(${horizontal ? '1., 0.' : '0., 1.'}) / size;
    var color = vec3f(0.);
    var sum = 0.;
    for (var j = -8; j <= 8; j++) {
      let t = f32(j);
      let weight = exp(-t * t * .055);
      let rgb = textureSampleLevel(source, linear, pixel.xy / size + axis * (1.34 * t), 0.).rgb;
      color += ${horizontal ? 'max(vec3f(0.), rgb - .19)' : 'rgb'} * weight;
      sum += weight;
    }
    return vec4f(color / sum, 1.);
  }
`
}

export const motes = /* wgsl */ `
  struct Speck { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) power: f32 }
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) j: u32) -> Speck {
    let k = f32(j);
    let xy = vec2f(hash(vec2f(k,5.)), hash(vec2f(k,8.)));
    let z = hash(vec2f(k,11.));
    let p = vec3f((xy.x - .5) * 16. + .32 * sin(u.time * .44 + k),
      .6 + 7. * fract(xy.y + u.time * .015), z * 11. - 5.);
    let c = worldToView(caveCamera()) * vec4f(p, 1.);
    let uv = corner(i);
    let power = .15 + .85 * pow(.5 + .5 * sin(k + u.time * .92), 3.);
    let point = c + vec4f(uv * (.066 + power * .092), 0., 0.);
    return Speck(projection() * point, uv, power);
  }
  @fragment fn fragment(s: Speck) -> @location(0) vec4f {
    let p = abs(s.uv);
    let glow = exp(-dot(p,p) * 12.) * .34 + exp(-dot(p,p) * 116.) * 3.1;
    let flare = exp(-min(p.x,p.y) * 62. - (p.x + p.y) * 4.);
    return vec4f(vec3f(2.3,1.16,.33) * (glow + flare * s.power), s.power);
  }
`

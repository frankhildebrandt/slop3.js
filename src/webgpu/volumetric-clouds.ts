/** Fill the 64³ single-channel repeat texture used by cloudField. The sampler returns values in [0, 1). */
export function cloudNoise(sample: (x: number, y: number, z: number) => number) {
  const size = 64
  const bytes = new Uint8Array(size ** 3)
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    bytes[x + size * (y + z * size)] = Math.floor(sample(x, y, z) * 256)
  }
  return bytes
}

/** Sample the noise volume in a bounded cloud layer or an oriented cloud bank. */
export const cloudDensityWgsl = /* wgsl */ `
  fn cloudLocal(p: vec3f, axis: vec2f) -> vec3f {
    return vec3f(dot(p.xz, axis), p.y, dot(p.xz, vec2f(-axis.y, axis.x)));
  }

  fn cloudField(point: vec3f, center: vec3f, halfSize: vec3f, axis: vec2f, street: bool,
      drift: vec2f, sky: vec2f, offset: f32, cover: f32, steps: f32, field: texture_3d<f32>, linear: sampler) -> f32 {
    let local = cloudLocal(point - center, axis) / halfSize;
    let h = local.y * .5 + .5;
    let deck = (point.xz + sky - center.xz - drift) / 218.;
    var p = vec3f(deck.x, h * 1.02, deck.y);
    if (street) { p = vec3f(local.x * 3.2 - dot(drift, axis) / 84., h * 1.28, local.z * .72); }
    p += vec3f(offset, .23, -offset * .77);
    let broad = textureSampleLevel(field, linear, (p + 14.) / 64., 0.).r;
    let fine = textureSampleLevel(field, linear, (p * 2.85 - 6.7) / 64., 0.).r;
    var profile = broad * .69 + fine * .31;
    if (steps > 8.) { profile += (textureSampleLevel(field, linear, (p * 7.1 + 9.) / 64., 0.).r - .5) * .11; }
    let lower = mix(.75, .23, cover);
    let envelope = smoothstep(0., .22, h) * (1. - smoothstep(.45 + broad * .22, 1., h));
    var shape = smoothstep(lower, lower + .19, profile) * envelope;
    if (street) { shape *= (1. - smoothstep(.30, 1., abs(local.z))) * (1. - smoothstep(.7, 1., abs(local.x))); }
    return shape;
  }
`

/** March through a finite box. Column zero holds radiance and column one holds opacity and depth. */
export function cloudMarchWgsl({ discardEmpty = true } = {}) {
  const empty = discardEmpty ? 'discard;' : 'return mat3x3f();'
  return /* wgsl */ `
  fn cloudMarch(eye: vec3f, world: vec3f, pixel: vec2f, projectionView: mat4x4f,
      center: vec3f, halfSize: vec3f, axis: vec2f, street: bool, drift: vec2f, sky: vec2f,
      offset: f32, cover: f32, weight: f32, steps: f32, field: texture_3d<f32>, linear: sampler,
      sun: vec3f, daylight: f32, warmth: f32, light: f32, flash: f32, ash: f32, mist: f32, hazeColor: vec3f) -> mat3x3f {
    let ray = normalize(world - eye);
    let origin = cloudLocal(eye - center, axis);
    let course = cloudLocal(ray, axis);
    let safe = select(vec3f(-1.), vec3f(1.), course >= vec3f(0.)) * max(abs(course), vec3f(.00001));
    let lower = (-halfSize - origin) / safe;
    let upper = (halfSize - origin) / safe;
    let first = min(lower, upper);
    let last = max(lower, upper);
    let enter = max(.08, max(first.x, max(first.y, first.z)));
    let leave = min(last.x, min(last.y, last.z));
    let fade = 1. - smoothstep(select(2600., 1150., street), select(3700., 1850., street), enter);
    if (leave <= enter || fade <= .001) { ${empty} }
    let scale = weight * fade * select(.041, .054, street);
    let span = min(leave - enter, select(980., 330., street));
    let dither = fract(52.9829189 * fract(dot(pixel, vec2f(.06711056, .00583715))));
    let facing = max(0., dot(ray, sun));
    let rim = mix(vec3f(.95, 1.03, 1.14), vec3f(1.34, 1.05, .77), pow(facing, 7.) * .67);
    let backlight = pow(facing, 4.) * light;
    let amber = warmth * backlight;
    var scatter = vec3f(0.);
    var opacity = 0.;
    var depth = enter;
    for (var i = 0.; i < steps && opacity < .975; i += 1.) {
      let fraction = (i + .42 + dither * .16) / steps;
      let travel = enter + span * fraction * (.53 + .47 * fraction);
      let stride = span / steps * (.53 + .94 * fraction);
      let p = eye + ray * travel;
      let rho = cloudField(p, center, halfSize, axis, street, drift, sky, offset, cover, steps, field, linear);
      if (rho < .009) { continue; }
      if (opacity <= .017) { depth = max(enter, travel - stride * .27); }
      let h = (p.y - center.y) / halfSize.y * .5 + .5;
      var shade = saturate(.25 + h * .85 - rho * .36);
      var lit = 1.;
      if ((steps > 5. || amber > .08) && daylight > .13) {
        lit -= cloudField(p + sun * 23., center, halfSize, axis, street, drift, sky, offset, cover, steps, field, linear) * .66;
        shade *= .57 + .43 * lit;
      }
      var day = mix(vec3f(.31, .39, .50), rim, shade) * mix(1., .51, cover * cover);
      day = mix(day, day * vec3f(1.19, .82, .62), warmth * light * .73);
      let edge = lit * pow(1. - rho, 2.1);
      day += mix(vec3f(.37, .38, .41), vec3f(1.50, .65, .22), warmth) * edge * backlight * (.19 + amber * .58);
      day = mix(day, mix(vec3f(.18, .058, .04), vec3f(.46, .21, .054), shade), ash);
      let night = mix(vec3f(.027, .039, .062), vec3f(.079, .102, .148), shade);
      let absorb = (1. - opacity) * (1. - exp(-rho * scale * stride));
      scatter += absorb * (mix(night, day, daylight) + vec3f(.21, .28, .4) * flash);
      opacity += absorb;
    }
    if (opacity <= .012) { ${empty} }
    let haze = smoothstep(.11, .88, mist) * smoothstep(16., 630., enter);
    let color = mix(scatter / opacity, hazeColor, haze * .78);
    let clip = projectionView * vec4f(eye + ray * depth, 1.);
    return mat3x3f(color, vec3f(opacity * (1. - haze * .5), saturate(clip.z / clip.w), 0.), vec3f(0.));
  }
`
}

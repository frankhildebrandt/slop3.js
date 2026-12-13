import { fieldSize, level } from './field-layout.js'

interface MistField {
  grid: number
  /** Floor samples at or above this level mark empty cells. */
  ceiling: number
  waterline: number
}

/** March towards the visible surface, blending near-ground fog into a distant bank over water. */
export function groundMistWgsl({ grid, ceiling, waterline }: MistField) {
  if (Math.fround(ceiling) <= Math.fround(waterline)) throw new RangeError('The ceiling must be above the waterline.')
  return /* wgsl */ `
  fn travelMist(color: vec4f, eye: vec3f, world: vec3f, pixel: vec2f,
      heights: texture_2d<f32>, field: texture_2d<f32>, patternSampler: sampler, origin: vec2f, drift: vec2f,
      haze: vec3f, amount: f32, basicSteps: f32, volumeSteps: f32, exposure: f32, sun: vec3f,
      light: vec3f, strength: f32, shadow: texture_depth_2d, projection: mat4x4f, shadows: f32) -> vec4f {
    let volume = volumeSteps > 0.;
    let opacity = amount * select(1., smoothstep(.015, .48, exposure), volume);
    if (opacity <= .006) { return color; }
    let distanceToSurface = distance(eye, world);
    let travel = min(distanceToSurface, select(28., 52., volume));
    let steps = select(basicSteps, min(volumeSteps, max(4., ceil(travel / 1.35))), volume);
    let ray = (world - eye) / max(.001, distanceToSurface);
    let stride = travel / steps;
    let phase = select(.5, .12 + .76 * fract(52.9829189 * fract(dot(pixel, vec2f(.06711056, .00583715)))), volume);
    let sunlight = strength * (.13 + 1.26 * pow(max(dot(ray, sun), 0.), 5.));
    var transmittance = 1.;
    var scattered = vec3f(0.);
    for (var i = 0.; i < steps; i += 1.) {
      let point = eye + ray * ((i + phase) * stride);
      let uv = (point.xz - origin) / ${fieldSize(grid)}.;
      let edge = min(uv, 1. - uv);
      let local = smoothstep(0., .17, min(edge.x, edge.y));
      var ground = 0.;
      if (local > 0.) { ground = textureLoad(heights, vec2i(floor(point.xz - origin)), 0).r; }
      else if (!volume) { continue; }
      if (local > .7 && ground >= ${level(ceiling)}) { continue; }
      let above = point.y - ground;
      let sea = point.y - ${level(waterline)};
      let bank = smoothstep(-.10, .45, sea) * (1. - smoothstep(3., 9.5, sea)) * .36;
      let low = smoothstep(-.15, .40, above) * (1. - smoothstep(.55, 2.8, above));
      let layer = select(low * local, mix(bank, low, local), volume);
      if (layer <= .001) { continue; }
      let billows = (point.xz - drift + point.y * vec2f(1.7, -.94)) / 128.;
      var body = textureSampleLevel(field, patternSampler, billows, 0.).r;
      if (volume) {
        let fine = billows.yx * 2. + vec2f(.28, .58) + point.y * vec2f(.012, -.007);
        body = body * .79 + textureSampleLevel(field, patternSampler, fine, 0.).r * .21;
      }
      let density = layer * smoothstep(.32, .71, body);
      if (density < .002) { continue; }
      var lit = 1.;
      if (volume && shadows > .5 && sunlight > .008) {
        let p = (projection * vec4f(point, 1.)).xyz;
        let border = min(p, 1. - p);
        let fade = smoothstep(0., .075, min(border.x, min(border.y, border.z)));
        if (fade > 0.) {
          let texel = vec2i(vec2f(p.x, 1. - p.y) * vec2f(textureDimensions(shadow)));
          if (textureLoad(shadow, texel, 0) < p.z - .00045) { lit -= fade; }
        }
      }
      let fog = select(haze, haze * .8 * mix(.42, 1., lit) + light * sunlight * lit, volume);
      let absorbed = transmittance * (1. - exp(-opacity * density * stride * .18));
      scattered += fog * absorbed;
      transmittance -= absorbed;
      if (transmittance < .025) { break; }
    }
    return vec4f(scattered + color.rgb * transmittance, color.a);
  }
`
}

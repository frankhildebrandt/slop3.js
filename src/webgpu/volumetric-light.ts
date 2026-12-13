/** Integrate in-scattered sunlight along a view ray up to the first opaque surface. */
export const sunMistWgsl = /* wgsl */ `
  fn sunMist(view: vec3f, camera: mat4x4f, light: vec3f, sun: vec3f, density: f32, pixel: vec2f,
      shadow: texture_depth_2d, matrix: mat4x4f, enabled: f32) -> vec3f {
    if (max(max(light.r, light.g), light.b) < .001) { return vec3f(0.); }
    let ray = normalize((camera * vec4f(view, 0.)).xyz);
    let stride = min(length(view), 110.) / 16.;
    let jitter = fract(52.9829189 * fract(dot(pixel, vec2f(.06711056, .00583715))));
    let dim = vec2f(textureDimensions(shadow));
    var sum = 0.;
    for (var i = 0.; i < 16.; i += 1.) {
      let travel = (i + jitter) * stride;
      let world = camera[3].xyz + ray * travel;
      let p = (matrix * vec4f(world, 1.)).xyz;
      if (enabled > .5 && all(p > vec3f(0.)) && all(p < vec3f(1.))) {
        let texel = vec2i(vec2f(p.x, 1. - p.y) * dim);
        if (textureLoad(shadow, texel, 0) < p.z - .0006) { continue; }
      }
      sum += exp(-density * travel);
    }
    let phase = (1. - .62 * .62) / (12.56637 * pow(1. + .62 * .62 - 1.24 * dot(ray, sun), 1.5));
    return light * (sum * stride * density * phase);
  }
`

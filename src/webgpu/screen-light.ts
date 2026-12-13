interface LightOptions {
  /** Number of taps shared by ambient occlusion and diffuse bounce. */
  samples?: number
  occlusion?: boolean
  bounce?: 'off' | 'soft' | 'strong'
  contacts?: boolean
}

/** Reconstruct view positions once. Unused effects are left out of the generated shader. */
export function surfaceLightWgsl({ samples = 12, occlusion = true, bounce = 'soft', contacts = true }: LightOptions = {}) {
  if (!Number.isInteger(samples) || samples < 1 || samples > 64) throw new RangeError('Expected 1 to 64 light samples.')
  return /* wgsl */ `
  fn surfaceLight(scene: texture_2d<f32>, z: texture_depth_2d, at: vec2f, invProj: mat4x4f,
    proj: mat4x4f, sun: vec3f, sunlight: f32) -> vec4f {
    let size = vec2f(textureDimensions(scene));
    let pixel = vec2i(at * size);
    let depth = textureLoad(z, pixel, 0);
    let centerUv = (vec2f(pixel) + 0.5) / size;
    let point = invProj * vec4f(centerUv * vec2f(2,-2) + vec2f(-1,1), depth, 1);
    let center = point.xyz / point.w;
    let n = cross(dpdy(center), dpdx(center));
    let normal = n / max(0.000000001, length(n));
    if (depth >= 1.0 || center.z < -90.0) { return vec4f(0,0,0,1); }
    var attenuation = 1.0;
    var bounce = vec3f(0);
    ${occlusion || bounce !== 'off' ? `
      let radius = clamp(proj[1].y * 0.65 * size.y / -center.z, 2.0, 64.0);
      let noise = fract(52.9829189 * fract(dot(at * size, vec2f(0.06711056, 0.00583715))));
      let turn = noise * 6.2831853;
      var occlusion = 0.0;
      for (var i = 0; i < ${samples}; i++) {
        let theta = turn + f32(i) * 2.3999632;
        let offset = vec2f(cos(theta), sin(theta)) * (1.0 + radius * (f32(i)+0.5)/${samples}.0);
        let q = pixel + vec2i(round(offset));
        if (any(q < vec2i(0)) || any(q >= vec2i(size))) { continue; }
        let uv = (vec2f(q) + 0.5) / size;
        let samplePoint = invProj * vec4f(uv * vec2f(2,-2) + vec2f(-1,1), textureLoad(z, q, 0), 1);
        let ray = samplePoint.xyz / samplePoint.w - center;
        let dist = max(length(ray), 0.001);
        let facing = max(0.0, dot(normal, ray) / dist - 0.05);
        let weight = facing * (1.0 - smoothstep(0.25, 1.8, dist));
        occlusion += weight;
        ${bounce !== 'off' ? 'bounce += min(textureLoad(scene, q, 0).rgb, vec3f(3)) * weight;' : ''}
      }
      ${occlusion ? `attenuation *= 1.0 - min(0.6, occlusion * 1.7 / ${samples}.0);` : ''}
      ${bounce !== 'off' ? `bounce *= ${bounce === 'strong' ? '1.2' : '0.75'} / ${samples}.0;` : ''}
    ` : ''}
    ${contacts ? `
      if (sunlight > 0.0 && dot(normal, sun) > 0.0) {
        for (var i = 1; i <= 8; i++) {
          let q = center + normal * 0.015 + sun * f32(i) * 0.055;
          let clip = proj * vec4f(q, 1.0);
          let uv = clip.xy / clip.w * vec2f(0.5,-0.5) + 0.5;
          if (clip.w <= 0.0 || any(uv < vec2f(0)) || any(uv >= vec2f(1))) { break; }
          let surface = invProj * vec4f(clip.xy / clip.w, textureLoad(z, vec2i(uv * size), 0), 1.0);
          let delta = surface.z / surface.w - q.z;
          if (delta > 0.02 && delta < 0.22) {
            attenuation *= 1.0 - 0.45 * sunlight * (1.0 - f32(i) / 9.0);
            break;
          }
        }
      }
    ` : ''}
    return vec4f(bounce, attenuation);
  }
`
}

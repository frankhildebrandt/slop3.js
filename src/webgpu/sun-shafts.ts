/** Scatter bright sky and add lens ghosts. The depth attachment must use 1.0 for open sky. */
export function sunLensWgsl({ shafts = true, flare = true } = {}) {
  return /* wgsl */ `
    fn sunLens(scene: texture_2d<f32>, z: texture_depth_2d, at: vec2f, sun: vec2f, radiance: vec3f) -> vec3f {
      let size = vec2f(textureDimensions(scene));
      let aspect = vec2f(size.x / size.y, 1.0);
      var glow = vec3f(0);
      if (any(radiance > vec3f(0))) {
        ${shafts ? `
          var decay = 1.0;
          for (var i = 0; i < 24; i++) {
            let p = mix(at, sun, f32(i) / 24.0);
            if (any(p < vec2f(0)) || any(p >= vec2f(1))) { break; }
            let px = vec2i(p * size);
            if (textureLoad(z, px, 0) >= 1.0) {
              let sky = textureLoad(scene, px, 0).rgb;
              let halo = (p - sun) * aspect;
              glow += min(max(sky - 0.6, vec3f(0)), vec3f(4)) * exp(-dot(halo, halo) * 28.0) * decay * 0.025;
            }
            decay *= 0.95;
          }
        ` : ''}
        ${flare ? `
          if (all(sun >= vec2f(0)) && all(sun < vec2f(1)) && textureLoad(z, vec2i(sun * size), 0) >= 1.0) {
            let ghost = length((at - (0.5 - (sun - 0.5) * 0.65)) * aspect);
            let halo = length((at - sun) * aspect);
            let dirt = fract(sin(dot(floor(at * 220.0), vec2f(12.9898,78.233))) * 43758.54);
            glow += vec3f(0.05,0.08,0.12) * (1.0 - smoothstep(0.06,0.08,ghost));
            glow += vec3f(0.23,0.15,0.08) * exp(-halo * 7.0) * (0.8 + dirt * 0.4);
          }
        ` : ''}
      }
      return glow * radiance;
    }`
}

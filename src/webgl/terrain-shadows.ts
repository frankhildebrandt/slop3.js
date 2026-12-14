export { heightfieldGlsl } from './heightfield.js'

/** Trace up to 680 metres in a Y-up heightfield. Leave caves and out-of-bounds surfaces alone. */
export const terrainShadowsGlsl = /* glsl */ `
  bool s3InsideTerrain(vec2 p, vec2 extent) {
    return all(greaterThanEqual(p, vec2(0.0))) && all(lessThanEqual(p, extent));
  }

  float s3TerrainSun(highp sampler2D elevation, vec3 point, vec3 sun, float strength,
                     vec2 samples, vec2 extent, float spacing, float floorY, float peak) {
    vec2 origin = point.xz;
    if (strength <= 0.0 || point.y > peak || !s3InsideTerrain(origin, extent)) return 1.0;
    float height = s3Height(elevation, (origin / spacing + 0.5) / samples, floorY);
    if (point.y < height - max(3.0, spacing * 0.7)) return 1.0;
    float horizontal = length(sun.xz);
    vec2 direction = sun.xz / max(horizontal, 0.001);
    float slope = sun.y / max(horizontal, 0.001);
    float base = max(point.y, height) + 0.7;
    float stepSize = max(4.0, spacing);
    float travel = stepSize * 1.5;
    float shadow = 0.0;
    for (int stepIndex = 0; stepIndex < 36; stepIndex++) {
      vec2 offset = origin + direction * travel;
      float rayY = base + travel * slope;
      if (travel >= 680.0 || rayY > peak || !s3InsideTerrain(offset, extent)) break;
      float cover = smoothstep(0.0, max(2.0, travel * 0.018), s3Height(elevation, (offset / spacing + .5) / samples, floorY) - rayY);
      shadow = max(shadow, cover * (1.0 - smoothstep(490.0, 680.0, travel)));
      if (shadow >= 0.999) break;
      travel += max(stepSize, travel * 0.16);
    }
    return 1.0 - shadow * strength;
  }
`

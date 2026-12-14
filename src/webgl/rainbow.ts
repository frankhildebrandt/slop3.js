/** Pass the inner and outer angular radii of the primary and secondary bows in degrees. Use in a fragment shader. */
export const rainbowGlsl = /* glsl */ `
  vec3 s3RainbowSpectrum(float red) {
    float hue = (1.0 - red) * .76;
    vec3 color = clamp(abs(fract(hue + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    return color * sqrt(max(sin(red * 3.14159), 0.0));
  }

  // Position across a bow from its inner (0) to its outer (1) rim, and a soft mask that is 0 outside it.
  vec2 s3BowBand(float angle, float inner, float outer, float soft) {
    float across = (angle - inner) / (outer - inner);
    float edge = soft / (outer - inner);
    return vec2(across, smoothstep(0.0, edge, across) * smoothstep(0.0, edge, 1.0 - across));
  }

  vec3 s3Rainbow(vec3 ray, vec3 sun, float strength, vec4 bands) {
    if (strength < .01) return vec3(0.0);
    float angle = degrees(acos(clamp(dot(ray, -sun), -1.0, 1.0)));
    float soft = max(.25, fwidth(angle) * 1.5);
    if (ray.y < -.02) return vec3(0.0);
    vec2 primary = s3BowBand(angle, bands.x, bands.y, soft);
    vec2 secondary = s3BowBand(angle, bands.z, bands.w, soft);
    vec3 bow = s3RainbowSpectrum(primary.x) * primary.y * .5 + s3RainbowSpectrum(1.0 - secondary.x) * secondary.y * .17;
    float inside = (1.0 - smoothstep(bands.x - 3.0, bands.x, angle)) * .04;
    float foot = smoothstep(-.02, .05, ray.y) * (1.0 - smoothstep(.5, .95, ray.y) * .55);
    return (bow + vec3(inside)) * strength * foot;
  }
`

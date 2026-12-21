/** A drifting tunnel along negative Z. Angle is in radians, depth runs from the far end (0) to the near end (1). */
export const spectralTunnelGlsl = /* glsl */ `
  vec3 s3TunnelAxis(float depth, float seconds) {
    vec2 drift = vec2(sin(6. * depth + seconds * .64), cos(8. * depth + seconds * .78));
    return vec3((1. - depth) * vec2(1.1, 1.4) * drift, -8. + 7. * depth);
  }

  vec3 s3SpectralTunnel(float angle, float depth, float seconds, float band, float drive) {
    float wave = .5 + .5 * sin(3. * angle + depth * 12.56637 - 2. * seconds);
    float petals = (.17 + .09 * band) * cos(5. * angle - 13. * depth + seconds * .68);
    float radius = (1. + .31 * drive + .12 * wave) * (1. + petals + .095 * sin(depth * 48. - seconds * 2.7));
    radius *= .69 + .31 * smoothstep(0., .39, depth);
    vec2 point = radius * vec2(cos(angle), sin(angle));
    return s3TunnelAxis(depth, seconds) + vec3(point, 0.);
  }
`

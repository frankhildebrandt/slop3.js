/** Return the offset from a fixed root, with a quadratic bend and a shorter blade under snow. */
export const windGrassGlsl = /* glsl */ `
  vec3 s3GrassBlade(vec2 vertex, vec2 rootXZ, vec3 shape, vec2 flow, float seconds, float frost) {
    vec2 bladeAxis = vec2(cos(shape.y), sin(shape.y));
    float phase = dot(rootXZ, vec2(0.28, 0.19));
    float gust = sin(phase - seconds * 1.85) * 0.55
      + sin(dot(rootXZ, vec2(0.65, -0.35)) - seconds * 2.7) * 0.23;
    float ripples = sin(shape.y * 2.0 + seconds * 3.8);
    vec2 wind = flow * 1.35;
    float tip = vertex.y * vertex.y;
    vec2 arch = vec2(-bladeAxis.y, bladeAxis.x) * 0.18;
    vec2 sway = tip * (arch + wind * (0.14 + gust * 0.37 + ripples * 0.05));
    return vec3(
      (bladeAxis.x * vertex.x * shape.z + sway.x * shape.x),
      vertex.y * shape.x * (1.0 - abs(gust) * tip * 0.07) * (1.0 - frost * 0.55),
      (bladeAxis.y * vertex.x * shape.z + sway.y * shape.x)
    );
  }
`

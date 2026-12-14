/** Integrate opacity up to 28 metres from the eye and fade at the edges of the floor map. */
export const groundMistGlsl = /* glsl */ `
  float s3GroundMist(highp sampler2D ground, highp sampler2D pattern, vec3 eye, vec3 target,
                     vec2 origin, vec2 extent, vec2 drift, float period, float amount, int steps) {
    if (amount <= 0.01 || steps <= 0) return 0.0;
    int count = min(steps, 6);
    vec3 ray = target - eye;
    float distanceToSurface = length(ray);
    float travel = min(distanceToSurface, 28.0);
    vec3 stride = ray * (travel / max(distanceToSurface, 0.001)) / float(count);
    float density = 0.0;
    for (int i = 0; i < 6; i++) {
      if (i >= count) break;
      vec3 p = eye + stride * (float(i) + 0.5);
      vec2 floorUV = (p.xz - origin) / extent;
      float edge = max(abs(floorUV.x - 0.5), abs(floorUV.y - 0.5));
      if (edge >= 0.5) continue;
      float fromGround = p.y - textureLod(ground, floorUV, 0.).r;
      if (fromGround <= 0.0 || fromGround >= 3.4) continue;
      vec2 drifted = p.xz - drift + vec2(p.y * 1.35, p.y * 0.72);
      float cloudBand = textureLod(pattern, drifted / period, 0.).r;
      float lowLayer = smoothstep(0.0, 0.16, fromGround) * (1.0 - smoothstep(0.45, 3.4, fromGround));
      density += smoothstep(0.32, 0.71, cloudBand) * lowLayer * (1.0 - smoothstep(0.32, 0.5, edge));
    }
    return 1.0 - exp(-density * travel * amount * 0.19 / float(count));
  }
`

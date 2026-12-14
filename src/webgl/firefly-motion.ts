/** Read paired BA texels from a row-major swarm grid. RG remains available for habitat data. */
export const swarmCellsGlsl = /* glsl */ `
  vec4 s3SwarmCell(highp sampler2D habitat, ivec2 cell, int side) {
    if (any(lessThan(cell, ivec2(0))) || any(greaterThanEqual(cell, ivec2(side)))) return vec4(0.);
    ivec2 dim = textureSize(habitat, 0);
    int index = (cell.y * side + cell.x) * 2;
    int nextIndex = index + 1;
    if (nextIndex >= dim.x * dim.y) return vec4(0.);
    vec2 xy = texelFetch(habitat, ivec2(index % dim.x, index / dim.x), 0).ba;
    vec2 zw = texelFetch(habitat, ivec2(nextIndex % dim.x, nextIndex / dim.x), 0).ba;
    return vec4(xy, zw);
  }
`

/** A common brightness for the insects and the surfaces they light. */
export const fireflyPulseGlsl = /* glsl */ `
  float s3FireflyPulse(vec2 root, float time) {
    return .62 + .18 * sin(time * 2.36 + dot(root, vec2(.63, .94)))
      + .20 * sin(time * 3.81 + dot(root, vec2(.82, -.51)));
  }
`

/** Orbit first, then sample the local floor, roof and habitat at the returned XZ. */
export const fireflyMotionGlsl = /* glsl */ `
  vec2 s3FireflyOrbit(vec4 swarm, vec3 seed, float time) {
    float canopy = step(.6, swarm.w);
    float angle = seed.y * 301.7 + time * (.34 + seed.x * .43);
    float radius = (.22 + sqrt(seed.z) * 1.19) * mix(.68, 1.0, canopy);
    return swarm.xz + vec2(cos(angle), sin(angle)) * radius;
  }

  float s3FireflyHeight(vec3 seed, vec2 ground, float top, float time) {
    float height = .38 + .92 * seed.x + .20 * sin(time * 1.3 + seed.y * 57.0);
    return ground.x + (ground.y > .6 ? min(height, max(.25, top - ground.x - .45)) : height);
  }

  float s3FireflyLife(vec3 seed, float quality, float rise, float groupPulse, float time) {
    float pulse = .5 + .5 * sin(time * mix(1.45, 3.7, seed.z) + seed.y * 53.4);
    return step(.2, quality) * step(abs(rise), 2.0)
      * (.35 + .65 * pulse * pulse) * (.64 + .36 * groupPulse);
  }
`

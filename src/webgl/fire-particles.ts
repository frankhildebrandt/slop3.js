/** Y-up particle trajectory and diameter. Scale the offset and diameter together for smaller sources. */
export const fireParticleGlsl = /* glsl */ `
  struct S3FireParticle {
    vec3 offset;
    float size;
    float life;
  };

  S3FireParticle s3FireParticle(float seed, float heading, float variant, float baseRadius, float seconds) {
    float smoke = float(variant == 1.0);
    float ember = float(variant == 2.0);
    float drift = float(variant == 3.0);
    float mist = float(variant == 4.0);
    float trail = float(variant == 5.0);
    float life = fract(seconds * mix(0.92 + seed * 0.46, 0.36, smoke) + seed);
    float radius = baseRadius * (1.0 - life * 0.72);
    vec2 sway = vec2(cos(heading), sin(heading)) * radius
      + (smoke * life * life + ember * life * 0.39) * vec2(0.53, 0.34);
    sway.x += life * sin(seconds * 2.8 + seed * 12.0) * 0.13;
    float lift = life * (0.97 + smoke * 1.46 + ember * 0.94);
    if (drift > 0.0) {
      life = fract(seconds * (0.24 + seed * 0.14) + seed);
      float angle = heading + life * 1.7;
      sway = vec2(cos(angle), sin(angle)) * (0.18 + life * 0.85);
      lift = 0.17 + life * 1.65;
    }
    if (mist > 0.0) {
      life = fract(seconds * (0.25 + seed * 0.1) + seed);
      sway = vec2(cos(heading), sin(heading)) * (0.08 + life * (0.5 + seed * 0.44));
      lift = 0.12 + life * (1.45 + seed * 0.32);
    }
    if (trail > 0.0) {
      life = fract(seconds * 0.43 + seed);
      vec2 direction = vec2(cos(heading), sin(heading));
      vec2 side = vec2(-direction.y, direction.x);
      sway = direction * (0.19 + life * 4.4) + side * (seed - 0.5) * (0.25 + life * 0.49);
      lift = 0.12 + sin(life * 3.14159) * (0.24 + seed * 0.28);
    }
    float size = (0.54 + seed * 0.21) * (1.0 - 0.64 * life);
    size = mix(size, 0.48 + 0.98 * life, smoke);
    size = mix(size, 0.055, ember);
    size = mix(size, 0.045 + seed * 0.045, drift);
    size = mix(size, 0.35 + life * 0.94, mist);
    size = mix(size, 0.12 + seed * 0.12, trail);
    return S3FireParticle(vec3(sway.x, lift, sway.y), size, life);
  }
`

/** Evaluate a unit sprite. The outer edge is transparent so callers may also layer sprites procedurally. */
export const fireColorGlsl = /* glsl */ `
  vec4 s3FireColor(vec2 point, float life, float variant, float seed, vec3 tint) {
    vec2 uv = (point - 0.5) * 2.0;
    uv.x *= 1.28;
    float edge = 1.0 - smoothstep(0.04, 1.0, length(uv));
    if (edge <= 0.01) return vec4(0.0);
    float decay = 1.0 - smoothstep(0.23, 1.0, life);
    float glow = edge * edge;
    vec3 color = mix(vec3(2.7, 1.33, 0.25), vec3(1.1, 0.13, 0.017), min(1.0, life * 1.3 + (1.0 - glow) * 0.28));
    float alpha = glow * decay * 0.87;
    if (variant == 1.0) {
      color = vec3(0.14, 0.123, 0.111) * (0.68 + seed * 0.62);
      alpha = edge * (0.2 + life * 0.24) * (1.0 - life) * 0.7;
    } else if (variant == 2.0) {
      color = vec3(2.8, 1.1, 0.25);
      alpha = edge * decay;
    } else if (variant == 3.0) {
      color = tint;
      alpha = glow * smoothstep(0.0, 0.14, life) * decay;
    } else if (variant == 4.0) {
      color = tint;
      alpha = edge * smoothstep(0.0, 0.25, life) * decay * (0.29 + seed * 0.12);
    } else if (variant == 5.0) {
      color = tint;
      alpha = glow * smoothstep(0.0, 0.08, life) * decay;
    }
    return vec4(color, alpha);
  }
`

export { flurryMotionGlsl, flurrySpriteGlsl, flurryShapeGlsl } from './flurry.js'

/** Wrap world-aligned seeds into the box centered on the eye. Use a constant or variable for span. */
export const weatherWrapGlsl = /* glsl */ `
  #define s3WrapWeather(offset, span, motion, eye) (mod((offset) * (span) + (motion) - (eye) + (span) * .5, (span)) - (span) * .5)

  float s3WeatherFade(vec3 relative, vec2 reach) {
    float edge = max(max(abs(relative.x), abs(relative.z)) / reach.x, abs(relative.y) / reach.y);
    return 1.0 - smoothstep(.57, 1.0, edge);
  }
`

/** Rain (0), snow (1) and ash (2). Choose a fall speed and keep it for sprite stretch. */
export const precipitationMotionGlsl = /* glsl */ `
  float s3FallRate(float seed, float snow, float ash) {
    return mix(mix(13.0, 1.35, snow), 1.75, ash) * mix(.76, 1.22, seed);
  }

  float s3RainRate(float seed, float amount) {
    return mix(6.5, 19.0, seed * seed) * (.84 + amount * .24);
  }

  vec3 s3Precipitation(float rate, vec3 offset, vec2 drift, vec2 wind, float clock, float kind, float particleDetail) {
    float snow = float(kind == 1.0);
    float ash = float(kind == 2.0);
    vec3 motion = vec3(drift.x, -clock * rate, drift.y);
    motion.xz += (snow * .42 + ash * .85) * vec2(sin(clock * 1.65 + offset.x * 80.0), cos(clock * 1.27 + offset.z * 70.0));
    if (particleDetail > 0.0) {
      float gust = sin(clock * .81 + offset.z * 14.0) * (.34 + ash * .8 + snow * .55);
      motion.xz += wind * gust;
      motion.y += (snow + ash) * sin(clock * 2.1 + offset.y * 27.0) * .30;
    }
    return motion;
  }
`

/** Drop, six-lobed crystal or cinder. grain holds a seed and a spin angle in radians. */
export const precipitationShapeGlsl = /* glsl */ `
  vec4 s3PrecipitationShape(vec2 shape, vec2 grain, float kind, float spark, float sandTint, float particleDetail) {
    float streak = (1.0 - smoothstep(.13, 1.0, abs(shape.x))) * (1.0 - smoothstep(.45, 1.0, abs(shape.y)));
    float flake = 1.0 - smoothstep(.22, 1.0, length(shape));
    float snow = float(kind == 1.0);
    float ash = float(kind >= 2.0);
    vec3 color = mix(mix(vec3(.68, .82, .91), vec3(.91, .96, 1.0), snow), vec3(.43, .27, .18), ash);
    color = mix(color, vec3(.70, .47, .27), sandTint * float(kind == 2.0));
    color = mix(color, mix(vec3(1.0, .18, .04), vec3(1.0, .62, .18), flake), spark);
    float mask = mix(streak * .46, flake * .92, max(snow, ash));
    if (particleDetail > 0.0) {
      if (kind == 0.0) {
        float narrow = 1.0 - smoothstep(.07, .96, abs(shape.x) * (1.0 + shape.y * .54));
        float tail = smoothstep(-1.0, -.44, shape.y) * (1.0 - smoothstep(.16, 1.0, shape.y));
        float offsetY = shape.y + .49;
        float head = exp(-12.25 * offsetY * offsetY);
        mask = narrow * (tail * .32 + head * .48);
        color *= mix(.58, 1.06, grain.x);
      } else if (kind == 1.0) {
        float angle = (dot(shape, shape) == 0.0 ? 0.0 : atan(shape.y, shape.x)) + grain.y;
        float lobes = cos(angle * 6.0);
        float radius = length(shape * vec2(1.0, mix(1.0, 1.8, abs(cos(grain.y)))));
        float crystal = 1.0 - smoothstep(.49 + lobes * .17, .78 + lobes * .15, radius);
        mask = mix(flake, crystal, mix(.57, .84, particleDetail - 1.0)) * .92;
      } else {
        float radius = length(shape + vec2(sin(grain.y), cos(grain.y)) * .14);
        mask *= mix(.53, .96, grain.x) * (1.0 - smoothstep(.65, 1.12, radius));
      }
    }
    return vec4(color, mask);
  }
`

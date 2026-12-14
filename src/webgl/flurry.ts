/** Hail (0), drifting petals (1), glimmering rain (2) and diamond dust (3). */
export const flurryMotionGlsl = /* glsl */ `
  vec4 s3FlurryMotion(vec3 offset, vec2 drift, float clock, float kind) {
    bool hail = kind == 0.0, petal = kind == 1.0, glimmer = kind == 2.0, sparkle = kind == 3.0;
    float rate = hail ? mix(13.0, 19.0, offset.x) : petal ? mix(.55, 1.25, offset.x) :
      glimmer ? mix(3.2, 5.6, offset.x) : mix(.06, .22, offset.x);
    float phase = offset.y * 61.0 + offset.z * 17.0;
    vec3 motion = vec3(drift.x, -clock * rate, drift.y);
    if (petal) motion += vec3(sin(clock * 1.3 + phase) * 1.4, sin(clock * 2.3 + phase) * .55, cos(clock * .9 + phase) * 1.1);
    if (sparkle) motion += vec3(sin(clock * .21 + phase), sin(clock * .37 + phase) * .6, cos(clock * .17 + phase)) * 1.6;
    return vec4(motion, rate);
  }

  vec4 s3HailBounce(vec3 world, float ceiling, vec2 wind, float rate, float seed) {
    if (world.y >= ceiling) return vec4(world, 1.);
    float since = (ceiling - world.y) / rate;
    float bounce = abs(sin(since * 11.0)) * exp(-since * 6.5) * mix(.18, .42, seed);
    vec3 hit = vec3(world.x + wind.x * since * .7, ceiling + .03 + bounce, world.z + wind.y * since * .7);
    return vec4(hit, 1.0 - smoothstep(.33, .55, since));
  }
`

/** Stretch fast drops along the view-space wind and tumble petals in the image plane. */
export const flurrySpriteGlsl = /* glsl */ `
  vec3 s3Iridescence(float hue) {
    return .55 + .45 * cos(6.2832 * (hue + vec3(0.0, .33, .67)));
  }

  vec2 s3FlurryCorner(vec2 corner, vec3 offset, float kind, float clock, vec2 wind,
      mat4 view, float rate, bool airborne) {
    bool hail = kind == 0., petal = kind == 1., glimmer = kind == 2.;
    float size = mix(.7, 1.25, offset.z);
    vec2 extent = vec2(hail ? .05 : petal ? .11 : glimmer ? .02 : .055) * size;
    vec2 axis = vec2(0.0, 1.0);
    if ((glimmer || hail) && airborne) {
      axis = normalize((view * vec4(wind.x * 5.0, -rate, wind.y * 5.0, 0.0)).xy + vec2(1e-5));
      extent.y = (glimmer ? .3 : .13) * size;
    } else if (petal) {
      float phase = offset.y * 61.0 + offset.z * 17.0;
      float spin = clock * mix(1.4, 3.6, offset.y) + phase;
      axis = vec2(sin(spin), cos(spin));
      extent.x *= mix(.22, 1.0, abs(cos(clock * mix(2.0, 4.4, offset.z) + phase)));
      extent.y *= 1.35;
    }
    vec2 across = vec2(-axis.y, axis.x);
    return axis * corner.y * extent.y + across * corner.x * extent.x;
  }

  vec4 s3FlurryTint(vec3 offset, float kind, float clock, float height, float brightness) {
    bool hail = kind == 0., petal = kind == 1., glimmer = kind == 2., sparkle = kind == 3.;
    float phase = offset.y * 61.0 + offset.z * 17.0;
    float twinkle = sparkle ? pow(max(sin(clock * mix(2.5, 7.0, offset.x) + phase), 0.0), 10.0) : 1.0;
    vec3 tint = hail ? vec3(.86, .92, 1.0) :
      petal ? mix(mix(vec3(1.0, .52, .7), vec3(1.0, .86, .92), offset.x), vec3(1.0, .88, .5), step(.88, offset.y)) :
      glimmer ? s3Iridescence(offset.x + clock * .07 + height * .04) * 2.2 :
      mix(vec3(1.0), s3Iridescence(offset.y), .35) * (1.1 + twinkle * 5.0);
    return vec4(tint, (glimmer || sparkle ? 1.0 : brightness) * (sparkle ? .55 + twinkle * .45 : 1.0));
  }
`

/** Shade a local [-1, 1] quad and return linear RGB with straight alpha. */
export const flurryShapeGlsl = /* glsl */ `
  vec4 s3FlurryShape(vec2 shape, float kind, vec3 tint) {
    float radius = length(shape);
    float mask;
    vec3 color = tint;
    if (kind == 0.0) {
      vec2 stone = vec2(shape.x, shape.y * .6);
      mask = (1.0 - smoothstep(.55, 1.0, length(stone))) * (.55 + .45 * smoothstep(-1.0, .4, shape.y));
      color *= .85 + .35 * (1.0 - smoothstep(0.0, .45, length(stone - vec2(-.25, .3))));
    } else if (kind == 1.0) {
      float petal = length(vec2(shape.x * (1.25 - shape.y * .35), shape.y));
      mask = 1.0 - smoothstep(.72, 1.0, petal);
      color *= .82 + .18 * smoothstep(0.0, .3, abs(shape.x)) + .12 * shape.y;
    } else if (kind == 2.0) {
      mask = (1.0 - smoothstep(.1, 1.0, abs(shape.x))) * (1.0 - smoothstep(.35, 1.0, abs(shape.y)));
    } else {
      float star = max(exp(-abs(shape.x) * 9.0) * (1.0 - abs(shape.y)), exp(-abs(shape.y) * 9.0) * (1.0 - abs(shape.x)));
      mask = max(star, 1.0 - smoothstep(.0, .3, radius));
    }
    return vec4(color, mask);
  }
`

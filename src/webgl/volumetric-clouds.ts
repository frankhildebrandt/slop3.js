export { cloudNoise } from '../cloud-noise.js'
export { cloudDensityGlsl, cloudProfileGlsl } from './cloud-density.js'

/** A drifting layer or a finite bank aligned with its horizontal axis. */
export const cloudFieldGlsl = /* glsl */ `
  struct S3CloudBank {
    vec3 center;
    vec3 halfSize;
    vec2 axis;
    vec2 drift;
    vec2 origin;
    bool street;
    float cover;
    float weight;
    float offset;
    int steps;
  };

  vec3 s3CloudLocal(vec3 p, vec2 axis) {
    return vec3(dot(p.xz, axis), p.y, dot(p.xz, vec2(-axis.y, axis.x)));
  }

  vec2 s3CloudRange(vec3 origin, vec3 course, vec3 halfSize) {
    vec3 safeCourse = mix(vec3(-1.0), vec3(1.0), step(0.0, course)) * max(abs(course), vec3(.00001));
    vec3 lower = (-halfSize - origin) / safeCourse;
    vec3 upper = (halfSize - origin) / safeCourse;
    vec3 first = min(lower, upper), last = max(lower, upper);
    float enter = max(.08, max(first.x, max(first.y, first.z)));
    float leave = min(last.x, min(last.y, last.z));
    return vec2(enter, leave);
  }

  float s3CloudField(highp sampler3D field, vec3 worldPoint, S3CloudBank bank) {
    vec3 local = s3CloudLocal(worldPoint - bank.center, bank.axis) / bank.halfSize;
    float height = local.y * .5 + .5;
    vec2 wind = bank.street ? vec2(dot(bank.drift, bank.axis), 0.0) : bank.drift;
    vec2 deckPoint = (worldPoint.xz + bank.origin - bank.center.xz) / 218.0;
    vec3 p = bank.street ? vec3(local.x * 3.2, height * 1.28, local.z * .72)
      : vec3(deckPoint.x, height * 1.02, deckPoint.y);
    p.xz -= wind / (bank.street ? 84.0 : 218.0);
    p += vec3(bank.offset, .23, -bank.offset * .77);
    vec2 profile = s3CloudProfile(field, p);
    if (bank.steps > 8) {
      profile.y += (texture(field, (p * 7.1 + 9.0) / 64.0).r - .5) * .11;
    }
    float shape = s3CloudDensity(profile, height, bank.cover);
    if (bank.street) {
      shape *= (1.0 - smoothstep(.30, 1.0, abs(local.z))) * (1.0 - smoothstep(.7, 1.0, abs(local.x)));
    }
    return shape;
  }
`

/** Integrate scattered light and report the first significant sample in world units. */
export const cloudMarchGlsl = /* glsl */ `
  struct S3CloudSun {
    vec3 direction;
    float warmth;
    float intensity;
    float daylight;
    float flash;
    float ash;
  };
  struct S3CloudHit { vec4 color; float depth; float entry; };

  S3CloudHit s3MarchCloud(highp sampler3D field, S3CloudBank bank, S3CloudSun sun,
      vec3 eye, vec3 ray, vec2 pixel) {
    S3CloudHit clearSky = S3CloudHit(vec4(0.), 0., 0.);
    vec3 origin = s3CloudLocal(eye - bank.center, bank.axis);
    vec2 interval = s3CloudRange(origin, s3CloudLocal(ray, bank.axis), bank.halfSize);
    float enter = interval.x, leave = interval.y;
    if (leave <= enter || bank.steps <= 0) return clearSky;
    float distanceFade = 1.0 - smoothstep(bank.street ? 1150.0 : 2600.0, bank.street ? 1850.0 : 3700.0, enter);
    if (distanceFade <= .001) return clearSky;
    float densityScale = bank.weight * distanceFade * (bank.street ? .054 : .041);
    float span = min(leave - enter, bank.street ? 330.0 : 980.0);
    float stepFraction = 1.0 / float(bank.steps);
    float dither = fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715))));
    float sunAngle = max(0.0, dot(ray, sun.direction));
    float facing = pow(sunAngle, 7.0);
    vec3 rim = mix(vec3(.95, 1.03, 1.14), vec3(1.34, 1.05, .77), facing * .67);
    float backlight = pow(sunAngle, 4.0) * sun.intensity;
    float amber = sun.warmth * backlight;
    vec3 scatter = vec3(0.0);
    float opacity = 0.0;
    float depth = enter;
    for (int i = 0; i < 12; ++i) {
      if (i >= bank.steps || opacity >= .975) break;
      float stepPosition = (float(i) + .42 + dither * .16) * stepFraction;
      float travel = enter + span * stepPosition * (.53 + .47 * stepPosition);
      float stride = span * stepFraction * (.53 + .94 * stepPosition);
      vec3 p = eye + ray * travel;
      float density = s3CloudField(field, p, bank);
      if (density < .009) continue;
      float absorb = 1.0 - exp(-density * densityScale * stride);
      if (opacity <= .017) depth = max(enter, travel - stride * .27);
      float height = (p.y - bank.center.y) / bank.halfSize.y * .5 + .5;
      float shade = clamp(.25 + height * .85 - density * .36, 0.0, 1.0);
      float sunlit = 1.0;
      if ((bank.steps > 5 || amber > .08) && sun.daylight > .13) {
        sunlit -= s3CloudField(field, p + sun.direction * 23.0, bank) * .66;
        shade *= .57 + .43 * sunlit;
      }
      vec3 dayCloud = mix(vec3(.31, .39, .50), rim, shade) * mix(1.0, .51, bank.cover * bank.cover);
      dayCloud = mix(dayCloud, dayCloud * vec3(1.19, .82, .62), sun.warmth * sun.intensity * .73);
      float edgeLight = sunlit * pow(1.0 - density, 2.1);
      dayCloud += mix(vec3(.37, .38, .41), vec3(1.50, .65, .22), sun.warmth) * edgeLight * backlight * (.19 + amber * .58);
      dayCloud = mix(dayCloud, mix(vec3(.18, .058, .04), vec3(.46, .21, .054), shade), sun.ash);
      vec3 nightCloud = mix(vec3(.027, .039, .062), vec3(.079, .102, .148), shade);
      scatter += (1.0 - opacity) * absorb * (mix(nightCloud, dayCloud, sun.daylight) + vec3(.21, .28, .4) * sun.flash);
      opacity += (1.0 - opacity) * absorb;
    }
    if (opacity <= .012) return clearSky;

    return S3CloudHit(vec4(scatter / opacity, opacity), depth, enter);
  }

  vec4 s3CloudHaze(S3CloudHit hit, vec3 mistColor, float weatherMist) {
    float haze = smoothstep(.11, .88, weatherMist) * smoothstep(16.0, 630.0, hit.entry);
    vec3 color = mix(hit.color.rgb, mistColor, haze * .78);
    return vec4(color, hit.color.a * (1.0 - haze * .5));
  }
`

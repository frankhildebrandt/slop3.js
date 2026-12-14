/** A cut-stone arch and its row of lights separate the hills from their reflection. */
export const river = /* glsl */ `
  vec3 night(vec2 p, vec2 moon) {
    vec2 q = p - moon;
    float radius = length(q);
    vec3 blue = mix(vec3(.28, .195, .45), vec3(.023, .024, .12), smoothstep(-.13, .47, p.y));
    float veil = s3CloudShape(p * vec2(4., 12.) - vec2(time * .021, 0.), 1.);
    blue += vec3(.074, .123, .17) * smoothstep(.31, .73, veil);
    blue += vec3(.12, .415, .51) * exp(-radius * 5.);
    blue += nightStars(p - look * .02, .41, 1.5) * (1. - veil);
    float maria = s3CloudShape(q * 34., 1.);
    vec3 ice = vec3(.93, .985, 1.) - vec3(.21, .14, .043) * smoothstep(.38, .83, maria);
    blue = mix(blue, ice, ink(radius - .063));
    blue += vec3(.24, .32, .37) * exp(-abs(radius - .063) * 46.);
    return mix(blue, vec3(.48, .59, .82), .34 * smoothstep(.555, .72, veil));
  }

  vec3 hills(vec3 sky, vec2 p, float tide) {
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      float x = p.x + .021 * look.x * layer + layer * 5.;
      float h = tide + (.34 - .086 * layer) * (.23 + s3Noise(vec2(x * 4., layer)) * .82)
        - .135 * exp(-abs(p.x) * 3.8);
      h += .053 * s3Noise(vec2(21. * x, layer)) + .018 * s3Noise(vec2(79. * x, 3.));
      float trees = s3Hash(vec2(floor(x * 419.), layer));
      vec3 slope = mix(vec3(.173, .201, .409), vec3(.028, .045, .144), .486 * layer);
      slope += vec3(.043, .113, .143) * exp(-abs(p.y - tide) * 14.);
      sky = mix(sky, slope, ink(p.y - h - .0065 * layer * trees));
    }
    return sky;
  }

  float arch(float x) {
    return .038 + .138 * exp(-x * x * 7.2);
  }

  vec3 bridge(vec3 sky, vec2 p) {
    vec2 b = vec2(abs(p.x), p.y - arch(p.x));
    vec2 stone = vec2(p.x, p.y * 1.69);
    float archway = .231 - length(stone);
    float pier = .076 - length((vec2(b.x, p.y * 1.19) - vec2(.345, 0.)));
    float wall = max(max(b.y, archway), pier);
    vec3 face = vec3(.018, .024, .072) * (1. + .57 * s3Hash(floor(stone * 37.)));
    face += vec3(.22, .31, .39) * exp(-abs(b.y) * 405.);
    float keystone = step(.76, fract(atan(stone.y, max(abs(stone.x), .0001)) * 16.));
    face += vec3(.059, .12, .143) * exp(-abs(archway) * 83.) * (1. - keystone);
    sky = mix(sky, face, ink(wall));
    float post = abs(mod(p.x + .019, .038) - .019);
    float rail = min(abs(b.y - .024) - .002, max(post - .002, abs(b.y - .014) - .014));
    sky = mix(sky, vec3(.013, .018, .063), ink(rail));
    float x = floor(p.x / .152 + .5) * .152;
    vec2 lamp = p - vec2(x, arch(x) + .042);
    sky = mix(sky, vec3(.021, .015, .035), ink(box(lamp + vec2(0., .014), vec2(.0035, .02))));
    sky += vec3(1., .445, .14) * (falloff(lamp * 58.) * .69 + 1.7 * ink(box(lamp, vec2(.005, .009))));
    return sky;
  }
`

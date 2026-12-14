/** A petal cup, folded leaves and curved stems. The root stays planted during the gust. */
export const tulips = /* glsl */ `
  vec3 petal(vec3 color, vec2 q, float hue, float seed, float aa) {
    vec3 red = vec3(.96, .09, .077);
    vec3 gold = vec3(1., .6, .052);
    vec3 pink = vec3(.99, .33, .46);
    vec3 tone = hue > .72 ? gold : mix(red, pink, smoothstep(.23, .58, hue));
    float head = length((q - vec2(0., .086)) * vec2(1., .82)) - .158;
    float scallop = .222 + .026 * cos(q.x * 43. + seed * 5.) + .019 * sin(q.x * 28.);
    head = max(head, q.y - scallop);
    float lip = q.y + .36 * q.x - .158 - .034 * sin(q.x * 23.);
    float side = smoothstep(-.08, .09, q.x - q.y * .23);
    float veins = .98 + .04 * cos(q.x * (109. - q.y * 124.) + q.y * 4.);
    vec3 petals = tone * (.53 + 1.7 * q.y + .22 * side) * veins;
    petals += vec3(.16, .03, .18) * (.85 - side);
    petals *= 1. - .4 * smoothstep(-.012, .005, lip);
    petals += vec3(1., .54, .115) * (.7 * exp(-abs(head) * 73.) + .49 * exp(-abs(lip) * 101.));
    return mix(color, petals, 1. - smoothstep(-aa, aa, head));
  }

  float leaf(vec2 p, float width) {
    float curve = p.x - p.y * (.27 + .65 * p.y);
    return abs(curve) - width * sin(6. * clamp(p.y, 0., .524));
  }

  vec3 flowers(vec3 color, vec2 p, float gust) {
    for (int row = 0; row < 6; row++) {
      float depth = float(row) / 5.;
      float s = .059 + .246 * depth * depth;
      float y = -.235 - .36 * depth * depth + (1. - wide()) * .091 * (1. - depth);
      if (p.y > y + s * 1.47 || p.y < y) continue;
      vec2 point = vec2(p.x / s + 19. * depth + look.x * depth, (p.y - y) / s);
      const float spacing = .56;
      float column = floor(point.x / spacing);
      for (int j = -2; j <= 2; j++) {
        vec2 key = vec2(column + float(j), float(row));
        float seed = s3Hash(key - .98), tint = s3Hash(key + .52);
        float x = (key.x + .2 + seed * .6) * spacing;
        vec2 q = point - vec2(x, 0.);
        if (q.x < -.84 || q.x > 1.065) continue;
        vec3 root = vec3(key.x * 2.4, 0., key.y * 7.6);
        float h = .74 + seed * .39;
        vec3 top = stemPoint(root, h, tint * 6.28, 1., vec2(gust, 0.), time);
        vec2 tip = top.xy - root.xy;
        float t = clamp(q.y / tip.y, 0., 1.);
        float stem = max(abs(q.x - tip.x * t * t) - .018, q.y - tip.y);
        float aa = .72 / (size.y * s);
        if (q.y > tip.y + .32 + aa) continue;
        vec2 v = vec2(abs(q.x - tip.x * .081), q.y - .096);
        float blade = max(leaf(v, .078), abs(v.y - .262) - .262);
        vec3 green = mix(vec3(.008, .075, .073), vec3(.51, .7, .16), .17 + .77 * t);
        green *= .5 + .43 * seed + .17 * sin(q.x * 44.);
        green += vec3(.27, .19, .02) * exp(-abs(blade) * 133.);
        color = mix(color, green, 1. - smoothstep(-aa, aa, min(stem, blade)));
        vec2 bloom = turn(atan(tip.x * 1.53, tip.y)) * (q - tip);
        color = petal(color, bloom, tint, seed, aa);
      }
    }
    return color;
  }
`

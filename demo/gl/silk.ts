/** A silk envelope, cut-paper seams and a suspended burner in lantern coordinates. */
export const silk = /* glsl */ `
  float blossom(vec2 p) {
    float petals = cos(atan(p.y, p.x + .0001) * 6.);
    float r = length(p);
    return min(abs(r - .088 - .029 * petals) - .014, abs(r - .034) - .011);
  }

  vec3 envelope(vec2 p, float seed, float width) {
    float x = p.x / width;
    float panel = asin(clamp(x, -1., 1.)) * 1.58 + .037 * sin(time * .44 + seed * 6.);
    vec2 uv = vec2(panel, p.y + .067 * (1. - x * x));
    float pleat = 1. - smoothstep(.004, .043, abs(fract(panel + .5) - .5));
    float fibres = .93 + .061 * s3Noise(p * 91.) + .032 * sin(uv.y * 132.);
    float glow = falloff((p + vec2(0., .184)) * vec2(2.86, 2.13));
    float curve = sqrt(max(0., 1. - x * x));
    vec3 vermilion = mix(vec3(.39, .039, .095), vec3(.74, .213, .044), seed);
    vec3 color = vermilion * (.54 + .87 * curve) + vec3(1.56, .61, .141) * glow;
    color *= fibres * (1. - .36 * pleat) * (.32 + .87 * dial.x);
    float trim = abs(abs(uv.y - .093) - .317);
    float border = min(abs(trim - .023) * .94, trim * .59) - .003;
    float flower = blossom(vec2((fract(panel) - .5) * .54, uv.y - .106));
    vec3 gold = vec3(1., .736, .261) * (.28 + .85 * dial.x);
    return mix(color, gold, (1. - smoothstep(-.007, .007, min(flower, border))) * .90);
  }

  vec3 fireflies(vec2 q, float seed) {
    vec3 points = vec3(0.);
    if (q.y < -.58 || q.y > 1.68 || abs(q.x) > 1.4) return points;
    for (int i = 0; i < 12; i++) {
      float key = fract(seed + float(i) * .618);
      S3FireParticle particle = spark(key, time * .27);
      vec2 path = particle.offset.xy * vec2(2.2, 1.08) + vec2(.02, -.5);
      path.x += sin(key * 25. + time * .44) * (.19 + .62 * particle.life);
      vec2 r = (q - path) / particle.size;
      vec4 flame = sparkColor(r * .69 + .5, particle.life, key);
      points += flame.rgb * (flame.a + falloff(r * .43) * .127 * (1. - particle.life));
    }
    return points * dial.y;
  }

  void lantern(inout vec4 scene, vec2 p, vec2 center, float h, float seed) {
    float air = time * .71 + seed * 31.7;
    center += vec2(.026 * cos(air * .52), .02 * sin(air)) + look * h * .24;
    vec2 q = turn(.149 * sin(air * .47)) * (p - center) / h;
    if (abs(q.x) > 2. || abs(q.y) > 2.) return;
    float aa = .79 / (size.y * h);
    float flux = (.92 + .08 * sin(time * 6.9 + seed * 25.)) * dial.x;
    float halo = falloff(q * 1.31);
    scene.rgb += vec3(.62, .134, .02) * halo * flux;
    float width = .314 + q.y * .081;
    float d = box(q / vec2(max(.05, width), 1.), vec2(.74, .381)) - .149;
    d = max(d, -.301 - q.y - .053 * abs(q.x / width));
    if (d < aa) {
      vec3 paper = envelope(q, seed, width);
      scene.rgb = mix(scene.rgb, paper, 1. - smoothstep(-aa, aa, d));
    }
    vec2 bottom = q + vec2(0., .323);
    float base = length(bottom * vec2(1., 4.)) - .253;
    scene.rgb = mix(scene.rgb, vec3(.256, .06, .031), 1. - smoothstep(-aa, aa, base));
    scene.rgb += vec3(.88, .307, .027) * flux * exp(-abs(base) * 79.);
    float string = line(vec2(abs(q.x), q.y), vec2(.058, -.531), vec2(.235, -.33));
    float basket = box(q + vec2(0., .526), vec2(.085, .021));
    float edge = min(basket, string - .005);
    scene.rgb = mix(scene.rgb, vec3(.18, .053, .018), 1. - smoothstep(-aa, aa, edge));
    vec2 uv = (q + vec2(0., .51)) / vec2(.151, .312) + vec2(.5, 0.);
    if (abs(uv.x - .5) < .9 && uv.y > 0. && uv.y < 1.) scene.rgb += wick(uv, time, seed) * flux;
    scene.rgb += vec3(1., .58, .12) * flux * falloff((q + vec2(0., .412)) * 5.1);
    scene.rgb += fireflies(q, seed);
    float heat = falloff((q - vec2(0., .484)) * vec2(3.16, 1.51));
    scene.a = max(scene.a, heat * flux);
  }
`

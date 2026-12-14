export const maples = /* glsl */ `
  vec3 maple(vec3 sky, vec2 p, float radius, float angle, float seed) {
    vec2 v = turn(angle) * p / radius;
    v.x *= 1. + .62 * abs(sin(seed + .75 * time));
    if (abs(v.x) > 1.2 || abs(v.y) > 1.1) return sky;
    float a = atan(v.x, v.y);
    float lobe = round(clamp(a / .71, -2., 2.));
    vec2 leaf = turn(lobe * .71) * v;
    float len = 1. - .107 * abs(lobe);
    float vein = abs(leaf.x);
    float margin = .19 * sin(3.14159 * clamp((leaf.y + .12) / len, 0., 1.));
    float d = max(vein - margin - .027 * sin(40. * leaf.y + 6. * vein), -leaf.y - .12);
    d = max(d, leaf.y + .12 - len);
    d = min(d, line(v, vec2(0.), vec2(.092, -.82)) - .023);
    vec3 color = mix(vec3(.81, .078, .034), vec3(1., .63, .055), clamp(leaf.y * .57 + .54 * sin(seed), 0., 1.));
    color *= .68 + .32 * smoothstep(-.012, .05, leaf.x);
    color += vec3(.34,.26,.09) * (1. - smoothstep(.012,.027,vein));
    return mix(sky, color, ink(d * radius));
  }

  vec3 grove(vec2 p) {
    float haze = s3CloudShape(p * 3. + vec2(.015 * time, .3), 0.);
    vec2 moon = p - vec2(.297, .159 + .19 * dial.z);
    float r = length(moon);
    vec3 sky = mix(vec3(.01,.039,.133), vec3(.06,.405,.48), smoothstep(.01,1.1,.35-p.y+haze*.6));
    sky += vec3(.74,.36,.087) * exp(-r*3.8) * (.58 + dial.z);
    sky = mix(sky, vec3(1.,.79,.47) + .19*haze, ink(r-.173));
    sky += vec3(.96,.65,.24) * .55 * ink(abs(r-.194)-.0008);
    for (int i=0; i<3; i++) {
      float layer = float(i), x = p.x + layer * 4.3 + .011 * layer * look.x;
      float ridge = .12 - layer * .135 + .35 * (s3Noise(vec2(3.6 * x,1.)) - .57)
                   + .11 * s3Noise(vec2(12. * x, .3)) + .043 * s3Noise(vec2(119. * x,2.));
      sky = mix(sky, mix(vec3(.116,.30,.374),vec3(.024,.044,.129),layer*.5) + .083*haze,
        .86 * smoothstep(-.02,.012, ridge-p.y));
    }
    vec2 groveUV = p + look*.026;
    groveUV.x += .033 * sin(groveUV.x * 37. + .67 * p.y);
    float column = floor(groveUV.x * 10.);
    float fall = s3Hash(vec2(column, 7.));
    float trunk = abs(fract(groveUV.x * 10.) - .16 - .61*fall) * .1;
    sky *= 1. - (.27+.39*fall) * (1.-smoothstep(.005,.019,trunk)) * smoothstep(.33,.72,abs(p.x));
    for (int i=0; i<16; i++) {
      float j = float(i);
      vec2 pos = vec2(1.63 * fract(.036 + j * .618) - .815,
        1.32 * fract(.373 * j - .074*time - travel*.61) - .66);
      pos.x += .067*sin(time + j*4.1 + pos.y*6.);
      sky = maple(sky, p-pos, .023 + .023 * fract(j*.34), time * .74 + j * 6.9, j);
    }
    return sky;
  }

  vec3 sparks(vec2 p) {
    vec2 q = p * 9. - vec2(.41*sin(time*.7 + p.y*5.),time*.73 + travel*3.);
    vec2 seed = floor(q);
    float phase = s3Hash(seed);
    vec2 cell = fract(q) - vec2(.2 + .6*phase, .16 + .68*s3Hash(seed+vec2(4.)));
    float d = length(cell);
    float ember = .7*exp(-12.*d) + 1.32*exp(-78.*d);
    return vec3(1.,.68,.29) * ember * (.53+.47*cos(time*2.6+93.*phase)) * smoothstep(.12,.37,phase) * smoothstep(.12,.49,length(p));
  }
`

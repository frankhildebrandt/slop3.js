export const glider = /* glsl */ `
  vec2 wingTip(float x) {
    float arc = sqrt(max(0., 1. - x*x));
    return vec2(x, .4 * arc + .046 * x);
  }

  vec3 wing(vec3 sky, vec2 p, float aa) {
    float x = clamp(p.x, -1., 1.);
    vec2 base = wingTip(x);
    float arch = 1. - x*x;
    float width = .05 + .207 * pow(arch, .52);
    float cell = fract((asin(x) * .31831 + .5) * 44.);
    float rib = 4. * cell * (1. - cell);
    float v = (p.y - base.y) / width;
    float fabric = max(abs(p.x)-1., (abs(v-.5) - .487 - .027 * rib) * width);
    float stripe = abs(p.x + .086 * v);
    vec3 nylon = mix(vec3(.69,.015,.042), vec3(1.25,.23,.023), .26 + .68*v);
    nylon = mix(nylon, vec3(1.25,.65,.085), smoothstep(.44,.46,stripe+.13*v));
    nylon = mix(nylon, vec3(.98,.92,.75), smoothstep(.56,.58,stripe+.13*v));
    nylon = mix(nylon, vec3(.09,.082,.15), smoothstep(.69,.70,stripe+.10*v));
    nylon = mix(nylon, vec3(.84,.086,.045), smoothstep(.88,.9,stripe));
    nylon *= (.73 + .26 * rib + .19 * smoothstep(.72,.96,v)) * (.83 + .18*cos(3.1*x+1.4));
    nylon += .19 * vec3(1.,.59,.44) * exp(-abs(v-.94)*32.);
    nylon *= 1. - .58 * (1. - smoothstep(.0,.06,v));
    return mix(sky, nylon, 1. - smoothstep(-aa,aa,fabric));
  }

  vec3 pilot(vec3 sky, vec2 p, float aa) {
    vec3 shade = vec3(.065,.04,.086);
    vec2 q = p - vec2(.012,-.65);
    float body = min(length(q - vec2(-.01,.049)) - .029,
      line(q,vec2(-.012,.012),vec2(.047,-.089)) - .041);
    body = min(body,line(q,vec2(.033,-.083),vec2(-.08,-.094))-.023);
    body = min(body,line(q,vec2(-.08,-.093),vec2(-.112,-.14))-.014);
    body = min(body,line(q,vec2(.0,-.051),vec2(-.077,-.112))-.017);
    body = min(body,line(q,vec2(-.077,-.112),vec2(-.067,-.159))-.014);
    float ropes = 1.;
    for (int i=0; i<2; ++i) {
      float signX = float(i)*2. - 1.;
      vec2 riser = vec2(.012 + signX*.075,-.51);
      body = min(body,line(q,vec2(0.,.003),vec2(.046*signX,.068))-.011);
      body = min(body,line(p, riser, vec2(.012,-.69))-.007);
      for (int j=0;j<5;++j) {
        float x = (.089 + .207*float(j)) * signX;
        ropes = min(ropes,line(p,riser,wingTip(x)));
      }
    }
    sky = mix(sky,shade,.58*(1.-smoothstep(0.,aa*1.15+.00084,ropes)));
    vec3 coat = mix(shade,vec3(.93,.22,.03),1.-smoothstep(.02,.037,length(q-vec2(.021,-.035))));
    return mix(sky,coat,1.-smoothstep(-aa,aa,body));
  }

  vec3 paraglider(vec3 sky, vec2 p, float scale, float bank) {
    p = turn(bank) * p / scale;
    if (abs(p.x)>1.04 || abs(p.y)>.85) return sky;
    float aa = .78 / (size.y * scale);
    return wing(pilot(sky,p,aa),p,aa);
  }
`

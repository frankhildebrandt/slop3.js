/** A high-wing floatplane viewed from above. Local Y points along the fuselage. */
export const seaplane = /* glsl */ `
  const vec3 scarlet = vec3(.97,.036,.024);
  const vec3 enamel = vec3(.98,.88,.67);
  const vec3 steel = vec3(.036,.049,.065);

  float airfoil(vec2 p) {
    float taper = smoothstep(.09,.53,p.x);
    vec2 wing = vec2(p.x,p.y + taper * .037);
    return box(wing - vec2(.254,.088), vec2(.234,.065 - taper * .026)) - .022;
  }

  float hull(vec2 p) {
    float taper = smoothstep(.01,.438,-p.y);
    float spine = box(p - vec2(0.,-.062),vec2(.018,.27)) - .042;
    spine = max(spine, p.x - .061 + taper * .046);
    return min(spine, box(p - vec2(0.,.23),vec2(.017,.032)) - .031);
  }

  float rudder(vec2 p) {
    vec2 fin = vec2(p.x, p.y + p.x * .23);
    return box(fin - vec2(.06,-.303), vec2(.092,.018)) - .024;
  }

  float pontoon(vec2 p) {
    return box((p - vec2(.13,.022)) * vec2(1.,.49), vec2(.004,.103)) - .017;
  }

  float shade(vec2 p) {
    p.x = abs(p.x);
    return min(min(hull(p),airfoil(p)), min(rudder(p),pontoon(p)));
  }

  vec3 airplane(vec3 sky, vec2 local, float span, float bank) {
    vec2 p = vec2(abs(local.x),local.y);
    if (p.x > .54 || abs(p.y) > .46) return sky;
    vec3 red = scarlet * (1. + bank * .2);
    float strut = line(p,vec2(.04,-.13),vec2(.13,-.02));
    strut = min(strut,line(p,vec2(.04,.133),vec2(.13,.206)));
    strut = min(strut,line(p,vec2(.13,-.008),vec2(.365,.068)));
    sky = mix(sky, steel, ink((strut - .0046) * span));
    float foot = pontoon(p);
    vec3 metal = mix(steel, vec3(.45,.58,.67), smoothstep(-.017,.005,p.x - .13));
    metal += vec3(.53) * exp(-abs(p.x - .137) * 411.);
    metal = mix(metal,red,step(.199,p.y));
    metal *= 1. - .5 * smoothstep(-.142,-.048,p.y) * (1. - smoothstep(.16,.19,p.y));
    sky = mix(sky,metal,ink(foot * span));

    float fin = rudder(p);
    vec3 tail = mix(enamel,red,step(.083,p.x));
    tail *= .62 + .43 * smoothstep(-.37,-.316,p.y);
    sky = mix(sky,tail,ink(fin * span));

    float wing = airfoil(p);
    vec3 paint = mix(enamel, red, step(.357,p.x));
    paint = mix(paint,enamel,step(.414,p.x) * step(p.x,.43));
    paint = mix(paint,red,step(p.x,.235));
    float contour = p.y + smoothstep(.09,.53,p.x) * .037;
    paint *= (.65 + .42 * smoothstep(.012,.125,contour)) * (1. + local.x * bank);
    paint *= 1. - .22 * ink((abs(contour - .04) - .0016) * span);
    paint *= 1. - .13 * ink((abs(fract(p.x * 14.) - .5) / 14. - .001) * span);
    paint += vec3(.27,.23,.19) * exp(-abs(wing + .009) * 270.);
    paint += enamel * smoothstep(.12,.16,contour) * .36;
    sky = mix(sky, paint, ink(wing * span));

    float fuselage = hull(p);
    float stripe = 1. - smoothstep(.014,.034,p.x + .033 * smoothstep(.1,.34,-p.y));
    vec3 body = mix(enamel,red,stripe);
    body *= .68 + .33 * sin(1.38 + local.x * 39.);
    body += vec3(.41,.3,.24) * exp(-abs(local.x - .019) * 144.);
    float screen = box(vec2(p.x * (1. - p.y * .52), p.y - .091),vec2(.035,.061)) - .011;
    vec3 glass = mix(vec3(.004,.038,.083), vec3(.022,.38,.48), smoothstep(.01,.156,p.y));
    glass += vec3(.57,.88,.91) * falloff(vec2((local.x + p.y * .49 - .065)*136.,(p.y-.119)*24.));
    glass *= .48 + .48 * step(.004,abs(p.y - .067));
    body = mix(body,steel,ink((screen - .006) * span));
    body = mix(body,glass,ink(screen * span));
    body = mix(body,red * (.48 + .54 * cos(local.x * 54.)),step(p.y,-.229) * step(p.x,.008));
    body = mix(body,steel,ink((abs(p.y - .234) - .007) * span));
    sky = mix(sky,body,ink(fuselage * span));

    float spinner = length((p - vec2(0.,.296)) * vec2(1.,.78));
    sky = mix(sky,red,ink((spinner - .02) * span));
    vec2 rotor = vec2(local.x,(p.y - .288) * 4.6);
    float blade = abs((turn(time * 27.) * rotor).x);
    float disc = ink((length(rotor) - .156) * span);
    sky = mix(sky,enamel,disc * (.18 + .49 * exp(-blade * 54.)));
    return sky;
  }
`

export const fox = /* glsl */ `
  float trim(float d) { return ink(.316 * d); }

  float fibers(vec2 p) {
    float angle = atan(p.y, p.x) + .069 * sin(p.x * 5. + p.y * 3.);
    vec2 flow = vec2(angle * 47., length(p) * 7.);
    return .63 * s3Noise(flow) + .37 * s3Noise(flow * vec2(3.3, 1.71));
  }

  vec3 foxEye(vec3 coat, vec2 p, float side) {
    vec2 q = turn(-.23) * (p - vec2(.393, .041));
    float blink = smoothstep(.978, 1., cos(time * 1.54 + .68));
    float lid = 1. - .968 * blink;
    float lineY = q.y + .045 * pow(min(1.,abs(q.x * 5.3)), 2.);
    float socket = length(vec2(q.x, abs(q.y) * 1.16 + .05)) - .183;
    coat *= 1. - .59 * exp(-23. * max(0., socket));
    float almond = length(vec2(q.x, abs(mix(lineY,q.y,lid))/lid + .092)) - .176;
    float flick = line(q, vec2(.093,.031), vec2(.216,.076)) - .018 * lid;
    coat = mix(coat, vec3(.095,.039,.052), trim(min(almond * lid-.018, flick)));
    vec2 v = (p - vec2(.393,.041)) / .117 + vec2(.11 - .13 * side * look.x, .12 - look.y*.1);
    float r = length(v);
    float spokes = sin(32.*atan(v.y,v.x)) * .5 + .5;
    vec3 iris = mix(vec3(.97,.45,.051), vec3(1.,.93,.46), smoothstep(-.26,.9,-v.y));
    iris *= (.81+.19*spokes) * (1.-.83*smoothstep(.52,1.,r)) * (1.-.56*smoothstep(0.,.7,v.y));
    iris = mix(iris, vec3(.05,.016,.047), smoothstep(.15,.37,.58-length(v*vec2(1.5,.56))));
    iris += vec3(.17,.28,.29)*falloff((v-vec2(0.,.41))*2.1);
    iris = mix(iris,vec3(1.,1.,.94),trim(.117*(length(v-vec2(-.265*side,.25))-.179)));
    iris += vec3(1.,.89,.63)*falloff((v-vec2(.267*side,-.36))*17.);
    return mix(coat, iris, trim(almond * lid + .008));
  }

  vec3 muzzle(vec3 coat, vec2 p) {
    vec2 q = p - vec2(0.,-.436);
    float smile = line(q, vec2(0.), vec2(0.,-.107)) - .008;
    smile = min(smile, abs(q.y + .104 - 2.2 * q.x * q.x) - .008 + max(0.,q.x-.152));
    coat = mix(coat, vec3(.21,.048,.049), trim(smile));
    float bridge = length(vec2(q.x, (q.y + .055) * 1.28)) - .122;
    coat *= 1. - .25 * exp(-14. * abs(bridge));
    float nose = length(vec2(q.x * (.79 - q.y*4.), q.y*1.17)) - .102;
    vec3 velvet = vec3(.075, .024, .051) + vec3(.27,.28,.29) * smoothstep(-.021,.103,q.y);
    velvet *= 1. - .78 * falloff((q-vec2(.079,-.002))*vec2(24.,38.));
    velvet += vec3(.62,.52,.44)*falloff((q-vec2(.013,.052))*vec2(14.,83.));
    return mix(coat, velvet, trim(max(nose,q.y-.073)));
  }

  vec3 portrait(vec3 bg, vec2 point) {
    float side = sign(point.x);
    vec2 p = vec2(abs(point.x), point.y);
    float fuzz = fibers(point + vec2(0.,.17)) - .5;
    vec3 white = vec3(1.,.90,.73);
    vec3 shade = vec3(.26,.119,.168);
    vec3 dye = mix(vec3(.032,.178,.31), vec3(.84,.109,.018), smoothstep(0.,.77,dial.x));
    dye = mix(dye, vec3(.95,.39,.038), smoothstep(.72,1.,dial.x));
    vec3 ginger = sqrt(max(glaze(vec3(.69,.215,.047), dye),vec3(0.)));
    float bib = p.x - .555 - .37*smoothstep(.3,1.54,-p.y) + .17*fuzz + .064*sin(16.*p.y);
    vec3 throat = mix(white*.71, ginger*.54, smoothstep(.29,.48,p.x+fuzz*.27+.103*sin(8.*p.y))) * (.93+.21*fuzz);
    throat *= .21+.79*smoothstep(.46,1.19,-p.y+.43*p.x);
    throat += vec3(1.,.43,.1)*exp(-22.*abs(bib))*.66*smoothstep(.2,.74,point.x);
    bg = mix(bg,throat,trim(max(bib,p.y+.024)));
    vec2 e = p - vec2(.61,.692);
    e = turn(.33 + .043*sin(time*1.8+side*2.6)) * e;
    float ear = max(abs(e.x)+.48*e.y-.272,abs(e.y)-.534);
    vec3 velvet = mix(ginger, shade, smoothstep(.22,.42,e.y));
    velvet = mix(velvet, shade*.42, smoothstep(.008,.023,-ear));
    velvet = mix(velvet, mix(vec3(.65,.225,.194), white, smoothstep(-.31,.26,-e.y)),
      smoothstep(.06,.095,-ear) * (.87+.25*fuzz));
    velvet += vec3(.98,.47,.19)*exp(-42.*abs(ear)) * (.24+.74*step(0.,side));
    bg = mix(bg, velvet, trim(ear - fuzz*.021));
    float outline = length(vec2(.986*p.x,1.24*(p.y-.069))) - .949;
    outline = max(outline, -p.y + .57*p.x - .716);
    outline = min(outline, length((p-vec2(.105,-.43))*vec2(1.,1.185))-.333);
    float tuft = abs(sin(21.*p.y+3.8*p.x)) * smoothstep(.56,.94,p.x);
    outline += .055*fuzz - .087*tuft;
    vec3 coat = ginger * (1.04+.25*fuzz-.22*p.x-.23*p.x*p.x);
    coat += vec3(.34,.166,.052)*falloff((point-vec2(.25,.43))*vec2(2.2,2.6));
    float cheek = .023 - .38*p.x + p.y + .218 * exp(-5.*p.x) + .078*sin(6.3*p.x);
    vec3 cream = mix(white,vec3(.73,.419,.347),smoothstep(.57,1.07,p.x-p.y*.62));
    coat = mix(coat,cream*(.99+.19*fuzz),1.-smoothstep(-.155,-.066,cheek+.21*fuzz));
    coat = mix(coat,white*(.95+.105*fuzz),trim(length((p-vec2(.12,-.46))*vec2(.81,1.25))-.307));
    coat = mix(coat,white,trim(length((p-vec2(.37,.261))*vec2(.54,1.08))-.063+.019*fuzz));
    int pattern = 1 + int(floor(dial.y * 6.99));
    vec2 marks = vec2(point.x * .91, point.y-.036);
    vec3 stamp = paintMask(coat, vec3(.94,.284,.059), marks, pattern);
    float accent = s3FaceMarking(marks, pattern);
    float fade = (1.-smoothstep(.47,.72,length(p-vec2(.31,.05)))) * (.89+.16*fuzz);
    coat = mix(coat, stamp + vec3(.31,.235,.051) * accent, fade);
    float star = abs(p.x) + .6*abs(p.y-.519);
    coat = mix(coat,vec3(1.,.86,.47),trim(min(abs(star-.083)-.007,star-.047)));
    coat += vec3(.326,.239,.083) * exp(-18.*star);
    coat = foxEye(coat,p,side);
    coat = muzzle(coat,p);
    coat += vec3(.69,.36,.109) * exp(-30.*abs(outline)) * (.34+.55*smoothstep(-.2,.56,point.x));
    bg = mix(bg,coat,trim(outline));
    for (int i=0; i<3; i++) {
      float k = float(i);
      float y = -.49 + k*.015 + (.335 - k*.107)*p.x - .24*p.x*p.x;
      float lineMask = step(.31,p.x) * step(p.x,.92+.107*k);
      bg = mix(bg, white, .68*trim(abs(y-p.y)-.0037) * lineMask);
    }
    return bg;
  }
`

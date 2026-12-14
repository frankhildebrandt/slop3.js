export const compassRose = /* glsl */ `
  float band(float r, float center, float width) {
    return 1. - smoothstep(width-.002,width+.002,abs(r-center));
  }

  float letters(vec2 p) {
    vec2 n = (p - vec2(.0,.703)) * 19.;
    float glyph = min(abs(abs(n.x)-.56) + max(0.,abs(n.y)-.82),line(n,vec2(-.56,.82),vec2(.56,-.82)));
    vec2 e = (p - vec2(.703,0.)) * 19.;
    glyph = min(glyph,min(line(e,vec2(-.5,.8),vec2(-.5,-.8)),min(
      line(vec2(e.x,abs(e.y)),vec2(-.5,.8),vec2(.54,.8)), line(e,vec2(-.5,0.),vec2(.36,0.)))));
    vec2 s = (p + vec2(0.,.703)) * 19.;
    if (s.y < 0.) s = -s;
    float curve = abs(length(vec2(s.x*.81,s.y-.407))-.436);
    if (s.x<0. || s.y>.45) glyph=min(glyph,curve);
    vec2 w = (p + vec2(.703,0.)) * 19.;
    w.x=abs(w.x);
    glyph=min(glyph,min(line(w,vec2(.765,.83),vec2(.38,-.8)),line(w,vec2(.38,-.8),vec2(0.,.46))));
    return 1.-smoothstep(.086,.153,glyph);
  }

  vec4 faceplate(vec2 p) {
    float r = length(p), a = atan(p.y,p.x);
    float angle = mod(a+.392699,.785398)-.392699;
    vec2 compass = r*vec2(cos(angle),sin(angle));
    vec2 rays = r*vec2(cos(.392699-abs(angle)),sin(.392699-abs(angle)));
    float arm = step(.5, cos(a*4.));
    float point = mix(.54,.62,arm);
    float star = 1.-smoothstep(-.003,.003,abs(compass.y) - (.62-compass.x)*.142 - (point-.62)*.22);
    float ray = 1.-smoothstep(-.003,.003,rays.y - (.443-rays.x)*.134);
    float facets = .42+.55*step(0.,angle);
    float ticks = 1.-smoothstep(.005,.011,abs(fract(a*22.91831+.5)-.5)*.043);
    float edge = .8-.029*step(.93,cos(36.*a));
    float marks = ticks * smoothstep(edge,edge+.006,r) * step(r,.866);
    float outer = band(r,.95,.078), inner = band(r,.859,.006);
    float circles = max(band(r,.608,.006),max(band(r,.585,.003),band(r,.354,.006)));
    float lettersMask = letters(p);
    float metal = max(max(star,ray),max(lettersMask,max(marks,max(circles, max(inner,outer)))));
    float light = .58 + .25*cos(a*3.-r*4.) + .12*cos(r*510.);
    light = mix(light,.58+.3*step(angle,0.),ray);
    light = mix(light,facets,star);
    light = mix(light,.93,max(lettersMask,marks));
    float depth = .19 + .14*circles + .24*marks + .24*lettersMask;
    depth = max(depth,.44*ray);
    depth = max(depth,star*(.64+.21*facets));
    depth = max(depth,outer*(.51+.39*sin((r-.878)*28.)+.039*cos(a*144.)));
    depth += inner*.21;
    return vec4(metal,light,.5+.25*cos(12.*a)+.2*cos(r*35.),.5+.5*depth);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (uv-.5) * (2. * 256. / 224.);
    if (length(p)<1.08) pixel=faceplate(p);
    else {
      float seed = s3Hash(gl_FragCoord.xy);
      float wear = s3Noise(uv*98.)*.49 + s3Noise(uv*37.)*.36 + seed*.15;
      float pit = smoothstep(.53,.84,wear);
      float scratch = smoothstep(.82,.95,s3Noise(uv*vec2(528.,22.)));
      pixel = vec4(.475 + seed*.077 - .31*pit - .135*scratch, .5 + .091*(seed-.5),
        .5 + (.04+.16*pit)*sin(seed*44.), .25+.64*pit);
    }
    if (gl_FragCoord.x < 1. && gl_FragCoord.y < 1.) pixel.a = 7./255.;
  }
`

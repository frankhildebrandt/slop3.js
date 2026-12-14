export const petals = /* glsl */ `
  vec3 silkenPetal(vec3 under, vec2 p, vec2 tip, float width, float seed, float front) {
    float span = length(tip);
    vec2 axis = tip / span;
    vec2 sideways = vec2(axis.y,-axis.x);
    float t = dot(p,axis) / span;
    if (t <= .0 || t >= 1.) return under;
    float arc = 4.*t*(1.-t);
    float d = dot(p,sideways) + arc*tip.x*.04;
    float breadth = width * pow(arc,.78)*(.99-.23*t);
    float edge = abs(d)-breadth;
    if (edge > .003) return under;
    float u = d / max(.0001,breadth);
    float fold = .5 + .5*cos(u*3.2-.72*seed);
    float veins = sin(u*(27.+seed*3.)+seed*56.+t*2.) + .62*sin(u*56.+t*.53+seed);
    vec3 plum = mix(vec3(.45,.024,.23),vec3(.88,.055,.34),seed);
    vec3 silk = mix(plum,vec3(1.28,.41,.66),smoothstep(.06,.86,t));
    silk += vec3(.06,.39,.17) * smoothstep(.22,.97,t) * fold;
    silk = mix(silk,vec3(1.,.23,.53),smoothstep(.87,1.,t));
    silk *= (.7+.31*fold+.035*veins+.09*seed) * (1.-.25*front);
    silk += vec3(1.,.51,.24)*.42*exp(-abs(edge)*470.);
    silk += vec3(1.,.31,.035) * (1.-front*.62) * falloff((p-vec2(.0,.052))*vec2(8.,10.));
    return mix(under,silk,1.-smoothstep(-.0018,.0018,edge));
  }

  vec3 whorl(vec3 c, vec2 p, float layer, float front, float opening) {
    float radius = (.327-.087*layer)*mix(.42,1.,opening);
    for (int i=0; i<7; ++i) {
      float seed = fract(float(i)*.618 + layer*.355 + .22*front);
      float offset = floor(float(i+1)*.5)*mix(-1.,1.,float(i%2));
      float angle = 1.57 + offset*.46 + .16*sin(layer*4.+front+.42*time);
      float x = cos(angle);
      float lift = (.118+.071*layer + .116*(1.-opening)) * (1. - x*x*.44);
      vec2 tip = vec2(radius*x, lift + (.083-.136*front)*sin(angle) + seed*.026);
      if (front>.5) tip.y = max(.024,tip.y*.67+.066*abs(x));
      tip.y += .006*sin(seed*5.+time*1.37);
      c = silkenPetal(c,p,tip,(.086-.009*layer)*(.84 + seed*.25),seed,front);
    }
    return c;
  }

  vec3 blooming(vec3 color, vec2 p, float open) {
    if (abs(p.x)>.38 || p.y<-.025 || p.y>.53) return color;
    vec3 c = whorl(color,p,0.,0.,open);
    c = whorl(c,p,1.,0.,open);
    c = whorl(c,p,2.,0.,open);
    c += vec3(.97,.51,.09)*.91*falloff((p-vec2(.0,.094))*vec2(10.,15.));
    for(int i=0; i<23; ++i) {
      float s = float(i)*.2856;
      float h = .11+.025*sin(8.*s);
      vec2 tip = vec2(sin(s)*.09,h+.013*cos(s));
      float stamen = line(p, vec2(.3*tip.x,.029),tip);
      c = mix(c, vec3(1.,.59,.06),1.-smoothstep(.0005,.0025,stamen));
      c += vec3(1.27,1.,.25)*falloff((p-tip)*vec2(244.,178.));
    }
    c = whorl(c,p,1.,1.,open);
    c = whorl(c,p,0.,1.,open);
    return silkenPetal(c,p,vec2(.002,.094),.062,.36,1.);
  }
`

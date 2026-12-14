export const navigation = /* glsl */ `
  vec3 chart(vec2 p, vec3 enamelColor) {
    vec2 q = turn(-.32)*p + vec2(.97,.28);
    float relief = .71*s3Noise(q*1.8)+.20*s3Noise(q*6.)+.09*s3Noise(q*21.);
    float contour = 1.-smoothstep(.0,.064,abs(fract(relief*17.)-.5));
    vec2 grid = abs(fract(q*3.)-.5);
    float linework = .45*contour + .24*(1.-smoothstep(.0,.012,min(grid.x,grid.y)));
    float angle = atan(q.y,q.x) * 5.093;
    linework += .45*(1.-smoothstep(.0,.004,abs(fract(angle)-.5)*length(q)));
    vec3 paper = mix(vec3(.049,.08,.12),enamelColor*.34,smoothstep(.49,.51,relief));
    paper += linework*vec3(.47,.41,.27);
    return paper * (1.-.7*falloff((p-vec2(.055,-.106))*.99));
  }

  vec3 pointer(vec3 face, vec2 p, float aa) {
    float angle = .34 + .42*sin(.735*time) + .45*(travel-.5) + .22*look.x;
    vec2 q = turn(-angle)*p;
    vec2 shade = abs(q-vec2(.037,-.039));
    face *= .48+.52*smoothstep(.02,.063,shade.x + .13*shade.y - .071);
    float width = abs(q.x) + .131*abs(q.y);
    vec3 red = mix(vec3(.76,.025,.054),vec3(1.,.22,.08),step(q.x,0.));
    vec3 white = mix(vec3(.56,.68,.79),vec3(1.,.99,.88),step(q.x,0.));
    vec3 needle = q.y>0. ? red : white;
    needle += vec3(.45)*exp(-abs(q.x)*500.);
    needle = mix(needle,vec3(1.,.77,.29),smoothstep(.078,.085,width));
    face = mix(face,needle,1.-smoothstep(.084-aa,.084+aa,width));
    float r = length(q);
    vec3 pin = mix(vec3(.34,.13,.037),vec3(1.25,.92,.39),.58+.4*sin(r*197.));
    pin += vec3(.76)*falloff((q-vec2(-.022,.025))*47.);
    return mix(face,pin,1.-smoothstep(.086-aa,.086+aa,r));
  }

  vec3 shackle(vec3 bg, vec2 p) {
    vec2 q=p-vec2(0.,1.176);
    float r=length(q);
    float clip = min(abs(r-.148)-.023,box(p-vec2(0.,1.01),vec2(.091,.066)));
    float bevel = .47+.37*cos(91.*(r-.149)+.6)+.14*sin(q.x*285.);
    vec3 gold = mix(vec3(.2,.07,.026),vec3(1.33,1.,.52),bevel);
    return mix(bg,gold,1.-smoothstep(-.004,.004,clip));
  }
`

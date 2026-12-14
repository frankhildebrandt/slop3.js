/** Side elevation of a polar research ship. All distances share the waterline as origin. */
export const ship = /* glsl */ `
  vec3 vessel(vec3 sky, vec2 p, float scale) {
    vec3 inkBlue = vec3(.039,.098,.168);
    vec3 steel = vec3(.19,.328,.431);
    vec3 white = vec3(.91,.97,1.);
    vec3 amber = vec3(1.,.71,.23);
    vec3 orange = vec3(1.,.294,.058);
    vec2 lamp = vec2(.128,.218);
    vec2 beam = turn(.133 + .14*sin(time*.87 + travel*3.)) * (p-lamp);
    float glow = exp(-abs(beam.y)/(.01+.106*abs(beam.x))) * exp(-1.54*abs(beam.x));
    sky += dial.w * vec3(.79,.532,.167) * glow * smoothstep(-.02,.04,beam.x);
    if (abs(p.x) > .436 || p.y < -.091 || p.y > .45) return sky;
    float x = p.x, y = p.y;
    float wire = min(line(p,vec2(-.33,.11),vec2(.028,.319)),line(p,vec2(.028,.319),vec2(.288,.118)));
    wire = min(wire,line(p,vec2(-.275,.108),vec2(-.226,.226)));
    sky = mix(sky,inkBlue,ink((wire-.0013)*scale));
    float mast = min(box(p-vec2(.028,.28),vec2(.005,.098)),box(p-vec2(-.226,.17),vec2(.003,.078)));
    mast = min(mast, min(box(p-vec2(.028,.305),vec2(.049,.003)), box(p-vec2(.028,.335),vec2(.032,.003))));
    sky = mix(sky,steel,ink(mast*scale));
    float flag = box(p-vec2(-.015,.36+.007*sin(74.*x+time*6.)),vec2(.041,.015));
    sky = mix(sky, abs(y-.36) < .004 ? white : orange, ink(flag*scale));

    float stack = box(p-vec2(-.139-.27*(y-.15), .153),vec2(.029,.068));
    sky = mix(sky, y>.20 ? inkBlue : y>.175 ? white : orange,ink(stack*scale));
    float cabin = min(box(p-vec2(-.034,.109),vec2(.185,.038)),box(p-vec2(.026,.158),vec2(.068,.049)));
    cabin = min(cabin,box(p-vec2(.031,.206),vec2(.102+.33*(y-.203),.025)));
    vec3 panel = mix(vec3(.53,.73,.81),white,.62+.35*sin(70.*y));
    float windows = max(abs(fract(x*38.)-.5)-.342, (abs(y-.208)-.013)*30.);
    windows = min(windows,max(abs(fract(x*42.)-.5)-.26,(abs(y-.125)-.007)*38.));
    panel = mix(panel, mix(inkBlue, amber, step(.62,s3Hash(vec2(floor(x*38.),1.)))),1.-smoothstep(-.03,.02,windows));
    panel = mix(panel,inkBlue,step(.227,y));
    sky = mix(sky,panel,ink(cabin*scale));
    float trim = min(box(p-vec2(.03,.235),vec2(.115,.004)),box(p-vec2(-.045,.152),vec2(.181,.004)));
    sky = mix(sky,orange,ink(trim*scale));
    float radar = min(length(p-vec2(-.016,.26))-.021,length(p-vec2(.077,.254))-.014);
    sky = mix(sky,white,ink(radar*scale));
    float deck = .081+.058*smoothstep(.115,.34,x);
    float rail = min(abs(y-deck-.022)-.0015,max(abs(y-deck-.01)-.013,abs(fract(30.*x)-.5)*.033-.001));
    sky = mix(sky,white,ink(max(rail,abs(x)-.335)*scale));

    float outline = max(max(y-deck,-y-.071),max(-.338-x-.26*y,x-.32-.56*y));
    float stripe = y - .081*smoothstep(.092,.407,x);
    vec3 hull = mix(vec3(.67,.059,.068),orange,smoothstep(-.025,.08,stripe));
    if (stripe < -.013) hull = inkBlue;
    if (y > deck-.012) hull = mix(inkBlue,white,.28);
    if (abs(stripe+.003) < .004) hull = white;
    float ports = length(vec2((fract(x*22.)-.5)/22.,stripe-.041));
    if (abs(x)<.22) hull = mix(hull,inkBlue,ink((ports-.007)*scale));
    if (x>.22 && x<.277 && abs(stripe-.018)<.038) {
      float bands = abs(fract(47.*(x-.41*y))-.5);
      hull = mix(hull,white,smoothstep(.13,.23,bands));
    }
    hull *= .9+.072*sin(x*146.)+.065*smoothstep(-.24,.1,x);
    sky = mix(sky,hull,ink(outline * scale));
    sky += dial.w * vec3(1.,.78,.31) * (1.95*falloff(48.*(p-lamp))+.34*falloff(14.*(p-lamp)));
    sky += vec3(1.,.12,.045)*falloff(81.*(p-vec2(.028,.382)));
    return sky;
  }
`

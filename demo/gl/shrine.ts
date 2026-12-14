/** Glazed tiles catch the moon along the ridgeline. Each floor has a separate furnace phase. */
export const shrine = /* glsl */ `
  vec3 storey(vec3 sky, vec2 p, float width, float floorIndex) {
    if (abs(p.x) > width+.047 || p.y < -.047 || p.y > .168) return sky;
    vec3 inkBlue = vec3(.047,.033,.13);
    vec3 cedar = vec3(.63,.104,.059);
    vec3 gilt = vec3(.976,.605,.157);
    float x = abs(p.x)/width;
    float y = p.y;
    float pitch = .104+.064*pow(1.-min(1.,x),2.4)+.029*pow(min(1.,x),6.);
    float bottom = .078 + .036*pow(min(1.,x),4.);
    vec3 light = furnace(vec2(fract(x+.19*floorIndex),clamp(y*6.,0.,1.))*.48,time+.8*floorIndex,.95);
    float lattice = abs(fract(p.x*64.)-.5);
    float bars = step(.39,lattice) + step(.413,abs(fract(y*94.)-.5));
    vec3 pane = mix(vec3(.154,.057,.116), light * vec3(1.4,1.04,.47), dial.x);
    float post = abs(fract(p.x * (3./width) + .5)-.5);
    vec3 wall = mix(pane,mix(cedar,inkBlue,post),clamp(bars*.66,0.,1.));
    if (post < .082 || y < .027) wall = cedar*mix(.48,1.,step(.023,y));
    if (y > .065) wall *= .48;
    sky = mix(sky,wall,ink(box(p-vec2(.0,.051),vec2(width*.62,.059))));
    float rail = min(abs(y-.006),abs(y-.026))-.003;
    rail = min(rail,max(abs(y-.016)-.012,lattice*.016-.0014));
    sky = mix(sky,cedar,ink(max(rail,abs(p.x)-width*.795)));
    sky = mix(sky,inkBlue,ink(box(p+vec2(.0,.003),vec2(width*.82,.009))));
    sky = mix(sky,gilt,.76*ink(box(p-vec2(.0,.009),vec2(width*.82,.0018))));
    float roof = max(max(y-pitch,bottom-y),abs(p.x)-width);
    vec3 tiles = inkBlue+vec3(.033,.062,.158)*smoothstep(.21,.48,abs(fract((p.x-.32*y*sign(p.x))*122.)-.5));
    tiles = mix(tiles,cedar,1.-smoothstep(.004,.012,y-bottom));
    tiles = mix(tiles,gilt,ink(abs(y-pitch)-.002)*.76);
    sky = mix(sky,tiles,ink(roof));
    vec2 bulb = vec2(abs(p.x)-width*.9,y-.075);
    vec3 lantern = mix(vec3(.46,.06,.059),light*vec3(1.,.82,.31),dial.x);
    sky = mix(sky,inkBlue,ink(box(bulb-vec2(0.,.019),vec2(.001,.022))));
    sky = mix(sky,lantern,ink(length(bulb*vec2(1.23,.81))-.01));
    sky += vec3(1.,.308,.028)*dial.x*(.83*falloff(bulb*40.)+.078*falloff(p*vec2(6.,21.)));
    return sky;
  }

  vec3 temple(vec3 sky, vec2 p) {
    vec2 pole = p - vec2(0.,.476);
    float cap = min(abs(pole.x)-.0025, length(pole-vec2(.0,.044))-.008);
    cap = min(cap, box(pole,vec2(.012,.025))+.0027*sin(610.*pole.y));
    sky = mix(sky,vec3(.134,.044,.091),ink(max(cap,abs(pole.y)-.067)));
    sky = mix(sky,vec3(1.,.79,.36),ink(length(pole-vec2(0.,.066))-.006));
    sky = storey(sky,p,.245,0.);
    sky = storey(sky,p-vec2(.0,.107),.201,1.);
    sky = storey(sky,p-vec2(.0,.214),.163,2.);
    return storey(sky,p-vec2(.0,.321),.135,3.);
  }
`

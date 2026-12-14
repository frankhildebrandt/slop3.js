export const lilies = /* glsl */ `
  vec3 lilyPad(vec3 water, vec2 p, float angle, float scale, float light) {
    vec2 q = turn(angle) * (p * vec2(1.,3.58)) / scale;
    float radius = length(q);
    float theta = atan(q.y,q.x);
    float rim = radius - .96 + .018*sin(theta*21.)+.024*sin(theta*11.);
    float cut = abs(q.y)-.21*q.x;
    if (rim>.02 || cut<0.) return water;
    float vein = smoothstep(.93,1.,cos(theta*22.+.25*sin(radius*6.)));
    vec3 leaf = vec3(.025,.172,.155) * (.39+light+.28*vein+.24*cos(radius*4.));
    leaf += vec3(.16,.56,.35) * exp(-abs(rim+.012)*30.) * (.32+.32*sin(theta*3.));
    vec2 grid = q*6.;
    vec2 drop = fract(grid)-.5;
    float bead = .18*pow(s3Hash(floor(grid)),4.);
    leaf = mix(leaf,leaf*.3,1.-smoothstep(bead,bead+.017,length(drop)));
    leaf += vec3(.71,.94,.97)*smoothstep(.04,.13,bead)*falloff((drop+bead*vec2(.26,-.34))*27.);
    return mix(leaf,water,smoothstep(-.014,.014,rim));
  }

  vec3 lagoon(vec2 p, vec2 moon, float spread) {
    vec2 across = p * vec2(7.,134.);
    float ripple = s3Noise(across+vec2(.24,-.8)*time) + .64*s3Noise(across*2.6-time*.63);
    vec2 q = vec2(p.x,-p.y) + vec2(.034,.022)*(ripple-.85);
    vec3 base = mix(vec3(.045,.273,.345),vec3(.006,.035,.088),smoothstep(-.092,.32,q.y));
    float reflection = falloff((p-vec2(moon.x,-.112))*vec2(5.4,2.54));
    base += vec3(.41,.76,1.)*reflection*smoothstep(1.,1.42,ripple);
    vec3 color = mix(base,blooming(base,q,spread), .56-.31*min(1.,-p.y*3.));
    color += vec3(.16,.23,.27) * smoothstep(1.22,1.61,ripple);
    color = lilyPad(color,p-vec2(-.415,-.097),1.8,.228,.29);
    color = lilyPad(color,p-vec2(.374,.017),-.97,.203,.74);
    color = lilyPad(color,p-vec2(.485,-.184),2.93,.276,.44);
    color = lilyPad(color,p-vec2(.014,-.015),-.36,.296,1.02);
    color *= 1.-.77*falloff((p-vec2(0.,-.02))*vec2(3.7,25.));
    return color;
  }

  vec3 riverside(vec2 p, vec2 moon) {
    vec2 dist = p-moon;
    float beam = .6+.26*sin(p.x*29.-p.y*9.+.14*time)+.09*cos(p.x*37.-p.y*13.);
    vec3 sky = mix(vec3(.018,.04,.144),vec3(.06,.50,.55),exp(-abs(p.y-.06)*4.8));
    sky += vec3(.28,.63,.82)*(.57*falloff(dist*5.) + .58*falloff(dist*10.));
    sky += vec3(.66,1.,.94)*ink(length(dist)-.049);
    float crown = .095+.26*pow(abs(p.x),.94)+.086*s3Noise(vec2(p.x*12.,.9))+.055*s3Noise(vec2(p.x*67.,.1));
    sky *= mix(.42,1.,smoothstep(crown-.012,crown,p.y));
    for (int i=0;i<2;i++) {
      float scale = float(i)+1.;
      vec2 t = vec2(p.x*16./scale+p.y*.72+scale, p.y);
      float hash = s3Hash(vec2(floor(t.x),scale));
      float blade = abs(fract(t.x)-.5+.34*sin(p.y*5.+hash*8.+time*.27));
      float height = .047+.36*hash*abs(p.x);
      float reeds = (.13+.1*hash)*clamp(1.-p.y/height,0.,1.);
      float tip = 1.-smoothstep(height-.023,height,p.y);
      sky *= 1.-.62*tip*(1.-smoothstep(reeds-.027,reeds+.027,blade));
    }
    vec2 dew = 13.*p + vec2(time*.08,.04*time);
    float seed = s3Hash(floor(dew));
    vec2 mote = fract(dew)-.5 + .27*vec2(sin(42.*seed+time),cos(67.*seed));
    sky += vec3(.19,.72,.61) * pow(seed,5.) * (.35*falloff(mote*5.) + .42*falloff(mote*23.));
    return sky + vec3(.10,.24,.29)*beam*falloff((p-moon)*vec2(2.1,2.3));
  }
`

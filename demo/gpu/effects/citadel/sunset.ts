export const sunset = /* wgsl */ `
  fn cloudBank(p: vec2f, i: f32) -> vec2f {
    let t = vec2f(4.*p.x+5.*i+.032*u.time*(1.+i),6.*p.y);
    let noise = skyCloud(t,1.);
    let ridge = .057-.123*i+.092*sin(t.x*1.21)+.244*(noise-.5)+.132*abs(p.x);
    let density = ridge-p.y+.036*skyNoise(6.1*t);
    return vec2f(smoothstep(-.014,.017,density),exp(-8.*abs(density))+.41*(noise-.5));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let night = u.knobs.w;
    let moon = vec2f(-min(.408,.29*u.size.x/u.size.y),.183)+.037*u.look;
    let radius = length(p-moon);
    let sky = mix(vec3f(.245,.498,.815),vec3f(.119,.056,.374),night);
    var rgb = mix(vec3f(1.31,.517,.432),sky,smoothstep(-.139,.481,p.y));
    rgb += vec3f(.474,.29,.172)*exp(-4.6*radius);
    let cell = (p+.006*u.look)*57.;
    let delta = abs(fract(cell)-.5);
    let sparkle = skyHash(floor(cell));
    let glow = exp(-32.*length(delta))+.45*exp(-48.*min(delta.x,delta.y)-7.*max(delta.x,delta.y));
    rgb += step(.93,sparkle)*glow*(.91+.59*cos(2.*u.time+sparkle*138.));
    let pearl = mix(vec3f(1.,.877,.692),vec3f(1.29,1.114,.979),smoothstep(.09,.147,radius));
    let shadow = distance(p,moon+vec2f(.057,.042));
    let disk = 1.-smoothstep(.133,.134,radius);
    rgb = mix(rgb,pearl,disk*(.25+.75*smoothstep(.112,.148,shadow)));
    rgb += vec3f(.81,.526,.192)*exp(-178.*abs(radius-.153));
    for (var i=0; i<5; i++) {
      let j = f32(i);
      let bank = cloudBank(p,j);
      let low = mix(vec3f(.716,.44,.826),vec3f(.193,.122,.477),j*.21);
      let top = mix(vec3f(1.25,.886,.72),vec3f(1.04,.532,.728),j*.22);
      rgb = mix(rgb,mix(low,top,bank.y),bank.x*.915);
    }
    return finish(rgb,pixel.xy);
  }
`

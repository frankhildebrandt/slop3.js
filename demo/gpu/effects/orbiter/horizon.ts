export const horizon = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+.016*u.look;
    let phase = u.knobs.z;
    let r = length(p-vec2f(0.,-1.73));
    let d = r-1.37;
    let narrow = 1.-smoothstep(.58,1.24,u.size.x/u.size.y);
    let halo = vec2f(-mix(.47,.173,narrow),.14+.146*phase+.145*narrow);
    let disc = length(p-halo);
    let cell = (p+vec2f(.01*u.time,0.))*57.;
    let star = hash(floor(cell));
    let glint = abs(fract(cell)-.5);
    var sky = mix(vec3f(.115,.09,.313),vec3f(.032,.012,.125),smoothstep(-.41,.42,p.y));
    sky += (1.-phase*.66)*vec3f(.39,.178,.45)*exp(-3.*abs(p.y+.28*p.x+.164));
    sky += vec3f(1.,.306,.12)*exp(-5.8*disc);
    sky += step(.87,star)*(.65+.34*sin(u.time*1.3+star*321.))*exp(-17.*length(glint));
    sky += step(.984,star)*exp(-48.*min(glint.x,glint.y)-4.*max(glint.x,glint.y));
    let transit = length(p-halo+vec2f(.19*(1.-phase),.034));
    let sun = mix(vec3f(.223,.071,.24),vec3f(1.5,1.04,.711),smoothstep(.116,.118,transit));
    sky = mix(sky,sun,1.-smoothstep(.117,.119,disc));
    sky += vec3f(1.,.616,.21)*exp(-136.*abs(disc-.118));
    let arc = smoothstep(-.11,.0,d);
    let bands = sin(156.*d+2.*sin(7.*p.x+u.time*.14));
    let rock = mix(vec3f(.214,.093,.355),vec3f(1.19,.26,.467),arc)+.054*bands;
    sky = mix(rock,sky,smoothstep(-.001,.001,d));
    sky += vec3f(1.,.39,.306)*(1.25*exp(-111.*abs(d))+.44*exp(-15.*abs(d)));
    return finish(sky,pixel.xy);
  }
`

export const eclipse = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let scale = min(1.,.868*u.size.x/u.size.y);
    let q = p / scale - vec2f(.031*u.look.x,.091+.018*u.look.y);
    let r = length(q);
    let theta = atan2(q.y,q.x);
    let distance = r-.128-.214*u.knobs.w;
    let field = vec2f(10.*q.x+u.travel,5.*q.y-.216*u.time);
    let haze = skyCloud(field,2.);
    let sparks = skyNoise(vec2f(theta*63.,r*5.-.62*u.time));
    let curl = skyCloud(q*8.36-.26*u.time,0.);
    let dust = exp(-9.1*abs(p.y+.49));
    let red = vec3f(.959,.114,.039);
    let gold = vec3f(1.15,.527,.169);
    var c = mix(vec3f(.018,.028,.101),vec3f(.296,.038,.191),.82*haze);
    c += vec3f(.011,.25,.44)*smoothstep(.46,.81,haze);
    c += red*(.28+.46*curl)*exp(-3.33*r);
    let glow = exp(-13.*abs(distance));
    let corona = exp(-abs(distance)*(4.+(1.-sparks)*27.));
    c += red*(corona*.46+.42*exp(-4.3*r))+.72*gold*glow;
    let stars = p*vec2f(59.,72.);
    c += vec3f(.65,.59,.793)*smoothstep(.74,.99,hash(floor(stars)))*(1.-smoothstep(.01,.081,length(fract(stars)-.5)));
    c = mix(vec3f(.043,.019,.102)+.246*red*curl+.44*red*glow,c,smoothstep(-.009,.004,distance));
    c += gold*(exp(-269.*abs(distance))+.28*corona*(.35+.65*curl));
    c += vec3f(1.,.91,.413)*(1.-smoothstep(.0001,.0028,abs(distance)));
    c += .297*gold*(1.-smoothstep(.0,.0016,abs(distance-.027)));
    c += .26*gold*(1.-smoothstep(.0,.002,abs(distance-.041)))*step(.21,sin(theta*98.));
    c += red*dust*(.46+1.1*haze) + gold*dust*haze*haze;
    return finish(c,pixel.xy);
  }
`

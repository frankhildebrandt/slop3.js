import { stars } from '../../../../examples/webgpu-starfield.js'

/** Layer the eclipse against a dust lane and a grazing view of the planet's atmosphere. */
export const horizon = stars.join('\n') + /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+.016*u.look;
    let phase = u.knobs.z;
    let r = length(p-vec2f(0.,-1.73));
    let d = r-1.37;
    let narrow = 1.-smoothstep(.58,1.24,u.size.x/u.size.y);
    let halo = vec2f(-mix(.47,.173,narrow),.14+.146*phase+.145*narrow);
    let disc = length(p-halo);
    let t = .003*u.time;
    let ray = normalize(vec3f(p.x-.04*u.travel+t,.57,p.y+.49));
    let lane = p.y+.194+.27*p.x+.038*sin(7.*p.x-.09*u.time);
    let at = vec2f((p.x-t)*3.1,lane*9.);
    let gas = skyCloud(at,1.);
    let cloud = skyCloud(at*2.7+.66*gas,0.);
    let mist = exp(-6.3*abs(lane))*(.51+.7*gas+.56*cloud);
    let tint = mix(vec3f(.047,.14,.389),vec3f(.642,.19,.477),smoothstep(.31,.89,gas));
    var sky = vec3f(.031,.017,.106)+tint*mist*(1.-phase*.55);
    sky += nightSky(ray,u.time)*.79;
    sky += vec3f(.863,.226,.103)*exp(-6.8*disc);
    let fringe = (p-halo)/max(.001,disc);
    let corona = skyNoise(fringe*18.-.19*u.time)+skyNoise(fringe*41.+.13*u.time);
    sky += vec3f(1.,.61,.12)*(.53+.45*corona)*exp(-42.*abs(disc-.118));
    let transit = length(p-halo+vec2f(.19*(1.-phase),.034));
    let shadow = vec3f(.061,.026,.13)+vec3f(.389,.108,.13)*pow(saturate(transit/.117),7.);
    let sun = mix(shadow,vec3f(1.5,1.04,.711),smoothstep(.116,.118,transit));
    sky = mix(sky,sun,1.-smoothstep(.117,.119,disc));
    sky += vec3f(1.,.616,.21)*exp(-136.*abs(disc-.118));
    let sphere = vec2f(p.x+.012*u.time,sqrt(max(.0,-d)))*vec2f(4.2,15.);
    let vortices = skyCloud(sphere,1.);
    let belt = skyCloud(4.1*sphere+vec2f(vortices,2.1*vortices),0.);
    let river = abs(.447-vortices-.128*(belt-.5));
    let sea = mix(vec3f(.07,.049,.216),vec3f(.699,.103,.388),smoothstep(.29,.716,vortices));
    let relief = mix(sea, vec3f(.96,.41,.682), smoothstep(.49,.778,belt));
    let air = exp(24.*min(.0,d));
    let rock = relief*(.745+.535*belt)+vec3f(1.,.437,.121)*(.51*exp(-88.*river)+air*.47);
    sky = mix(rock,sky,smoothstep(-.001,.001,d));
    sky += vec3f(1.,.39,.306)*(1.25*exp(-111.*abs(d))+.44*exp(-15.*abs(d)));
    return pigment(sky);
  }
`

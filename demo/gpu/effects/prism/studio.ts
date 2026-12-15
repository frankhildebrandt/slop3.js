export const studio = /* wgsl */ `
  fn ring(p: vec2f, radius: f32, glow: f32) -> f32 {
    return exp(-glow*abs(length(p)-radius));
  }
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let orbit = p - vec2f(0.,.079);
    let violet = vec3f(.441,.137,.859);
    let ice = vec3f(.014,.825,1.29);
    var rgb = vec3f(.034,.023,.095);
    rgb += mix(violet,ice,saturate(.5+.98*p.x))*.38*exp(-5.*length(orbit));
    let film = .32+.047*sin(u.time*.55);
    let h = .087+.12*u.knobs.x;
    let disc = .314+.018*u.knobs.z;
    let radius = length(orbit);
    rgb += violet * (.097*ring(orbit,disc,25.)+.472*ring(orbit,disc,649.));
    rgb += ice*film*ring(orbit,disc+.018,612.);
    let ticks = fract(atan2(orbit.y,orbit.x)*19.0986+u.time*.26);
    rgb += vec3f(.419,.39,.68)*(1.-smoothstep(.036,.069,ticks))*step(abs(radius-disc-.009),.006);
    let sky = (p + vec2f(0.,-.019*u.time) + .02*u.look)*34.;
    let twinkle = hash(floor(sky));
    rgb += step(.72,twinkle)*exp(-17.*length(fract(sky)-.5))*(.56+.42*sin(u.time+twinkle*26.));
    let q = vec2f(p.x,(p.y+.246)*5.);
    if (p.y < -.131) {
      rgb = mix(rgb,vec3f(.019,.023,.079),smoothstep(.131,.24,-p.y));
      let halo = ring(q,.361,21.)+.25*ring(q,.416,55.);
      rgb += mix(ice,violet,saturate(p.x+.52))*halo*h;
      rgb += vec3f(.846,.851,1.)*.52*ring(q,.361,431.);
    }
    return finish(rgb,pixel.xy);
  }
`

export const dawn = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sun = vec2f(min(.38,.286*u.size.x/u.size.y),.206)+u.look*.039;
    let radius = length(p-sun);
    let bands = skyCloud(vec2f(p.x*2.7-.048*u.time,p.y*21.),1.);
    let cirrus = skyCloud(vec2f(p.x*4.9-.072*u.time,p.y*48.),1.);
    let cloud = smoothstep(.51,.76,bands+.23*(cirrus-.5));
    var sky = mix(vec3f(1.25,.818,.61),vec3f(.337,.276,.585),smoothstep(-.091,.56,p.y));
    sky += vec3f(.96,.391,.205)*.73*exp(-3.7*radius);
    sky = mix(sky,vec3f(1.29,.275+.67*smoothstep(.09,.33,p.y),.302),1.-smoothstep(.122,.126,radius));
    sky += vec3f(1.,.86,.53)*.41*exp(-203.*abs(radius-.128));
    sky = mix(sky,vec3f(1.12,.827,.78)+vec3f(.22,.18,.044)*cirrus,cloud*.75);
    for (var i = 0; i<3; i++) {
      let j = f32(i);
      let x = p.x*5.+18.*j+.11*u.look.x;
      let y = .23*skyCloud(vec2f(x,5.72),0.)+.022*skyNoise(vec2f(x*7.,1.))-.062*j-.092;
      let ridge = mix(vec3f(.737,.476,.594),vec3f(.113,.198,.34),j*.37);
      sky = mix(sky,ridge+.17*exp(-49.*abs(p.y-y)),step(p.y,y));
    }
    if (p.y<-.111) {
      let wave = skyCloud(vec2f(11.*p.x,171.*p.y+u.time*1.89),0.);
      let shine = abs(p.x-sun.x+.41*(wave-.46));
      sky = mix(vec3f(.073,.163,.315),vec3f(.937,.514,.566),.89*wave+(.55+p.y)*.52);
      sky += vec3f(1.,.812,.469)*(.86*exp(-13.*shine)+.19*smoothstep(.55,.76,wave));
      sky += vec3f(.58,.44,.36)*exp(46.*(p.y+.111));
    }
    return finish(sky,pixel.xy);
  }
`

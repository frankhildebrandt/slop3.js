export const horizon = /* wgsl */ `
  fn mountain(x: f32) -> f32 {
    return .121*abs(sin(8.67*x))+.023*sin(39.*x+.71)+.009*cos(x*91.);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.04;
    let sun = vec2f(-min(.42,.29*u.size.x/u.size.y),.158+.11*u.knobs.w);
    let d = length(p-sun);
    let haze = vec3f(1.14,.583,.406);
    var c = mix(haze,vec3f(.113,.294,.662),smoothstep(-.019,.54,p.y));
    let x = p.x+u.travel*.092+u.time*.013;
    let uv = vec2f(x*2.74,p.y*10.+.21*sin(x*5.));
    let veil = skyCloud(uv,1.);
    let low = smoothstep(.39,.63,veil);
    c = mix(c,c*vec3f(.67,.646,.84),low*.92);
    c += vec3f(.581,.21,.117)*exp(-19.*abs(veil-.521))*(.34+.64*p.y);
    c += vec3f(.22,.143,.129)*smoothstep(.56,.723,skyCloud(uv*vec2f(1.32,3.48)+1.91,0.));
    c += vec3f(1.,.48,.192)*.953*exp(-4.41*d);
    c += vec3f(1.,.82,.72)*(1.-smoothstep(.111,.114,d));
    for (var i=0;i<3;i++) {
      let f = f32(i);
      let shore = u.knobs.w*.086-.049-.037*f;
      let height = shore+mountain(p.x+.071*f+u.travel*.043)*smoothstep(.114,.71,abs(p.x));
      let ridge = mix(vec3f(.593,.365,.518),vec3f(.113,.14,.309),.434*f);
      c = mix(c,ridge,1.-smoothstep(height-.001,height+.001,p.y));
    }
    return finish(c,pixel.xy);
  }
`

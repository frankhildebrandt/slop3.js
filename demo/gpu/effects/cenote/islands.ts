export const islands = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sky = mix(vec3f(1.19,.77,.54),vec3f(.337,.643,.965),smoothstep(.14,.528,p.y));
    let sun = p-vec2f(min(.419,.318*u.size.x/u.size.y),.273)+.033*u.look;
    var rgb = sky + vec3f(.284,.41,.59)*exp(-6.*length(sun))+.71*(1.-smoothstep(.074,.076,length(sun)));
    let t = u.time*.12;
    for (var i=0; i<4; i++) {
      let k = f32(i);
      let x = (p.x+.01*u.look.x*k+.13*u.travel)*4.7+15.3*k;
      let ridge = .087*cos(2.7*x+.97*sin(x))+.036*sin(8.*x)+.014*sin(18.*x)+.004*cos(118.*x);
      let h = .193-.041*k+ridge;
      let cliff = mix(vec3f(.569,.638,.82),vec3f(.066,.48,.594),k/3.);
      rgb = mix(rgb, cliff+.207*exp(-31.*abs(p.y-.046)), 1.-smoothstep(h,h+.004,p.y));
    }
    let shore = .038;
    if (p.y < shore) {
      let a = 1./(.103+shore-p.y);
      let x = p.x*a;
      let shoreFog = smoothstep(.0,.12,shore-p.y);
      let swell = sin(17.*a+3.*x+13.*t)+sin(x*19.+a*29.-t*11.);
      let glimmer = smoothstep(1.1,1.96,swell);
      rgb = mix(vec3f(.035,.286,.531),vec3f(.306,.956,.889),smoothstep(-.523,shore,p.y));
      rgb += (.023*swell+.123*glimmer)+.58*vec3f(1.,.836,.5)*exp(-9.*abs(sun.x))*(.36+glimmer);
      rgb = mix(vec3f(.611,.872,.912),rgb,shoreFog);
      rgb *= 1.-.69*exp(-dot(p*vec2f(2.4,4.)+vec2f(0.,1.),p*vec2f(2.4,4.)+vec2f(0.,1.)));
    }
    return finish(rgb,pixel.xy);
  }
`

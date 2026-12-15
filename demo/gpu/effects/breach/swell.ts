export const swell = /* wgsl */ `
  struct Ripple {
    @builtin(position) clip: vec4f,
    @location(0) grid: vec4f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Ripple {
    let tile = corner(i);
    let x = tile.x;
    let z = tile.y;
    let front = u.knobs.w*.114-.304;
    let wave = .64*sin(3.52*x+1.41*z+u.past.x)+.31*cos(4.1*z-4.7*x+u.past.y)+.2*sin(11.3*x+2.1*z-u.past.x*2.);
    let high = (u.past.z+.035)*wave*tile.w;
    let join = min(abs(abs(z)-3.),abs(abs(x)-3.));
    let lifted = high*smoothstep(.0,.37,join);
    let slope = .0242+.012*smoothstep(.0,8.,z);
    let shore = vec2f(.176*x,front-slope*z+.132*lifted*smoothstep(-10.,-7.,z));
    let pos = vec4f(shore*vec2f(2.*u.size.y/u.size.x,2.),.5-.038*z,1.);
    return Ripple(pos,vec4f(x,z,high,tile.z));
  }

  @fragment fn fragment(r: Ripple) -> @location(0) vec4f {
    let p = r.grid.xy;
    let t = u.time;
    let chop = skyNoise(p*vec2f(4.,13.)+vec2f(t*.81,0.));
    let small = skyNoise(p*vec2f(11.,25.)+vec2f(-t*.91,t));
    let swash = .74*sin(p.x*8.+sin(p.y*4.2)+t*2.01)+.71*cos(7.63*p.x-7.*p.y+t*1.84)+chop-.5;
    let light = smoothstep(-.14,.286,r.grid.z+swash*.051+chop*.045);
    let reef = mix(vec3f(.016,.104,.255),vec3f(.18,.636,.73),light);
    let distance = 1.-smoothstep(-9.8,-.31,p.y);
    var color = mix(reef,vec3f(.43,.405,.62),distance*.71);
    let shimmer = smoothstep(1.13,1.61,.37*swash+.67*chop+.744*small+.47*sin(r.grid.z*39.));
    let sun = -min(.42,.29*u.size.x/u.size.y);
    let path = exp(-6.83*abs(.176*p.x-sun));
    color += (path*1.12+.12)*vec3f(1.,.559,.326)*(.21+shimmer*1.52)*u.knobs.z;
    let foam = abs(length((p-vec2f(-.59,.0))*vec2f(.64,1.))-.95-swash*.18);
    color += exp(-foam*3.02)*(.56+shimmer*.53+chop*.32)*vec3f(.75,1.,1.);
    color += smoothstep(.53,.78,r.grid.z+swash*.184+chop*.26+small*.22)*vec3f(.4,.651,.72);
    return finish(color,r.clip.xy);
  }
`

export const pond = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let radius = length(p);
    let band = cos(radius*83.-u.time*2.);
    let rgb = vec3f(.018,.046,.105)+vec3f(.06,.218,.227)*exp(-2.8*radius)*(.53+.47*band);
    return finish(rgb,pixel.xy);
  }
`

export const glaze = /* wgsl */ `
  struct Tile {
    @builtin(position) clip: vec4f,
    @location(0) color: vec3f,
    @location(1) local: vec3f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Tile {
    let cube = corner(i);
    let loc = instance(id*2u);
    let ink = instance(id*2u+1u);
    let radius = length(loc.xy);
    let arc = .26+.18*sin(u.time*.35)+(.5-u.travel)*.95+.21*u.look.x;
    let flow = .12*arc+.16*sin(radius*9.-u.time*.63)+.78*(u.knobs.x-.5);
    let angle = arc+flow;
    let r = mat2x2f(cos(angle),sin(angle),-sin(angle),cos(angle));
    let seed = hash(loc.xy);
    let gap = 1.-smoothstep(-.21,.14,u.knobs.y-.84*loc.z);
    let front = radius-(.05+.53*u.knobs.x);
    let wave = cos(front*78.-u.time*2.)*exp(-abs(front)*13.);
    let up = .021*wave+.011*ink.w + .008*seed;
    let chip = vec2f(cube.x,cube.y)*.00495*(1.-.32*gap);
    let p = r*(loc.xy*(1.+gap*.39+wave*.016)+chip)+gap*vec2f(.024*cos(seed*15.),.18*seed);
    let h = up+.019*cube.z+.28*gap*(seed-.5);
    let s = min(1.09,1.09*u.size.x/u.size.y);
    let point = vec2f(p.x,.922*p.y+(.42+.117*u.look.y)*h)*s;
    let z = .5-.4*h+.22*p.y;
    let gold = vec3f(1.35,.88,.24);
    let fleck = .79+seed*.39;
    var rgb = ink.rgb*fleck;
    let clear = select(vec3f(.009,.118,.207),vec3f(.159,.588,.55),ink.w>.1);
    rgb = mix(rgb,clear,(1.-u.knobs.z)*(.62-.39*ink.w));
    let sun = max(0.,sin(dot(p,vec2f(8.,12.))+u.time*.64));
    let shine = pow(sun,16.)*smoothstep(.57,.93,seed);
    rgb = mix(rgb,gold,u.knobs.w*loc.w*.82);
    rgb += gold*(.56*shine+.19*max(0.,wave))*u.knobs.w;
    return Tile(vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),z,1.),rgb,cube.xyw);
  }

  @fragment fn fragment(v: Tile) -> @location(0) vec4f {
    let edge = smoothstep(.63,1.,max(abs(v.local.x),abs(v.local.y)));
    let bevel = (.27*v.local.y-.17*v.local.x)*edge;
    let face = select(1.,.39,v.local.z>.1);
    return finish(v.color*(1.+bevel)*face,v.clip.xy);
  }
`

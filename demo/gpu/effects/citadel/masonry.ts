export const masonry = /* wgsl */ `
  struct Wall {
    @builtin(position) clip: vec4f,
    @location(0) stone: vec4f,
    @location(1) light: vec3f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Wall {
    let stone = corner(i*2u);
    let paint = corner(i*2u+1u);
    let opening = 1.-smoothstep(-.055,.214,u.knobs.x-.46*paint.w);
    let angle = -.64+(u.knobs.y-.56)*4.9+.22*sin(.361*u.time)+.68*(u.travel-.5)+.31*u.look.x;
    let seed = 82.*paint.w;
    let offset = vec3f(7.*cos(seed),11.*sin(seed*3.17),6.*sin(seed))*opening;
    var p = (stone.xyz-vec3f(.5,6.7,.5))*(1.+.22*opening)+offset;
    if (stone.w==14.) { p.z+=.91*sin(u.time*3.4+p.x*.88); }
    let x = dot(p.xz,vec2f(cos(angle),sin(angle)));
    let z = dot(p.xz,vec2f(-sin(angle),cos(angle)));
    let tilt = .307+.093*u.look.y;
    let y = p.y*cos(tilt)-z*sin(tilt)+.75*sin(u.time*1.2);
    let range = z*cos(tilt)+p.y*sin(tilt);
    let zoom = mix(.71,1.,smoothstep(.27,.69,u.knobs.x));
    let size = .01136*zoom*min(1.,1.24*u.size.x/u.size.y);
    let place = size*vec2f(x,y)+vec2f(.019,.004);
    return Wall(vec4f(place*vec2f(2.*u.size.y/u.size.x,2.),.52-.009*range,1.),stone,paint.rgb);
  }

  @fragment fn fragment(w: Wall) -> @location(0) vec4f {
    let p = w.stone.xyz;
    let tile = w.stone.w;
    let brick = floor(p+vec3f(.003));
    let fleck = hash(brick.xz+brick.y*91.);
    let night = u.knobs.w;
    let shadow = mix(vec3f(1.08,.938,.92),vec3f(.48,.45,.847),night);
    let sun = smoothstep(-18.,21.,p.x+.47*p.y);
    var rgb = w.light*(shadow+.31*vec3f(1.1,.48,.183)*sun)*(.91+.13*fleck);
    if (tile>8.5 && tile<9.5) {
      rgb = mix(vec3f(.197,.113,.288),vec3f(1.46,1.23,.39),u.knobs.z*(1.16+.086*sin(4.*u.time+p.x)));
    } else if (tile>11.5 && tile<12.5) {
      let stream = sin(p.y*.86+7.*u.time+24.*brick.x);
      rgb = mix(vec3f(.112,.59,1.),vec3f(.85,1.1,1.21),.52+.35*stream+.18*fleck);
      if (p.y< -21.-4.*sin(17.*p.x+.61*u.time)) { discard; }
    } else if (tile>13.5 || (tile>7.5 && tile<8.5)) {
      rgb = w.light*1.48;
    }
    let mist = (1.-smoothstep(-25.,-4.,p.y))*.96;
    return finish(mix(rgb,vec3f(.934,.695,.904),mist),w.clip.xy);
  }
`

export const surface = /* wgsl */ `
  fn bank(p: vec3f, side: f32) -> vec3f {
    let pose = motion.data[0];
    let bend = select(side*(.068*sin(2.42*u.time)+.064*pose.y),0.,side==2.);
    let heading = pose.z-.275+u.look.x*.23;
    let pitch = .608-.157*u.look.y+.83*pose.y;
    return roll(tilt(yaw(roll(p,bend),heading),pitch),pose.x*1.35-.172);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let n = corner(2u*i+1u);
    let head = n.w==2.;
    let pivot = vec3f(0.,.129,.312);
    let turnHead = select(0.,-.361,head);
    let p = bank(tilt(v.xyz-pivot,turnHead)+pivot,n.w);
    let wingspan = abs(bank(vec3f(1.,0.,0.),0.).xy);
    let height = .398/(.384+2.52*wingspan.y);
    let width = .467*u.size.x/u.size.y/(.24+2.52*wingspan.x);
    let scale = min(.289,min(width,height));
    let y = .018+.004*motion.data[0].w+.032*(u.travel-.5);
    return Surface(clip(p.xy*scale+vec2f(0.,y),p.z),v,bank(tilt(n.xyz,turnHead),n.w),vec4f(p,n.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let light = dot(n,normalize(vec3f(-.71,.91,.32)));
    let sun = smoothstep(-.26,.9,light);
    let rim = pow(saturate(.89*n.y-.62*n.x-.22*n.z),4.);
    let base = rgb(v.local.w);
    let x = abs(p.x);
    let shafts = (x*.57+p.z*.84)*x+p.z*.52;
    let barbs = mix(x*1.64+p.z,p.z*.57-x,smoothstep(.53,1.7,x));
    let lines = (.5+.5*cos(345.*barbs+3.1*sin(shafts*51.)))*(.25+.75*sin(shafts*142.));
    let down = (.044*lines+.022*(hash(floor(p.xz*457.))-.5))*smoothstep(.06,.18,x);
    let shade = base*(vec3f(.49,.41,.534)+vec3f(.73,.657,.483)*sun);
    let sheen = vec3f(.41,.165,.099)*saturate(light)*(.6+.4*sin(27.*shafts))*.25;
    let cool = vec3f(.047,.063,.151)*saturate(.59-light);
    var c = shade+cool+down+sheen;
    c += vec3f(1.,.559,.204)*(.47*rim+.58*edge(n)*saturate(n.y-n.x));
    if (v.world.w==2.) {
      c = mix(c,base*(vec3f(.72,.649,.713)+vec3f(.57,.498,.322)*sun),.67);
      c += vec3f(.35,.168,.044)*rim;
    }
    return pigment(c);
  }
`

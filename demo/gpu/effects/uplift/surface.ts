export const surface = /* wgsl */ `
  fn bank(p: vec3f, side: f32) -> vec3f {
    let pose = motion.data[0];
    let bend = side*(.086*sin(3.41*u.time)+.081*pose.y);
    return roll(tilt(yaw(roll(p,bend),pose.z+u.look.x*.29),.526-.21*u.look.y+pose.y),pose.x*1.19);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let n = corner(2u*i+1u);
    let p = bank(v.xyz,n.w);
    let y = -.029 + .0048*motion.data[0].w + .042*(u.travel-.5);
    let scale = (.243-.072*abs(motion.data[0].x))*min(1.,.79*u.size.x/u.size.y);
    return Surface(clip(p.xy*scale+vec2f(.0,y),p.z),v,bank(n.xyz,n.w),vec4f(p,n.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let light = dot(n,normalize(vec3f(-.83,1.,.61)));
    let shade = rgb(v.local.w)*(vec3f(.78,.563,.57)+vec3f(.605,.692,.631)*saturate(light));
    let plumage = edge(n)*(.23+.53*saturate(n.y-n.x));
    let c = shade+vec3f(.9,.526,.185)*plumage+vec3f(.16,.095,.34)*saturate(-light);
    return finish(c,v.clip.xy);
  }
`

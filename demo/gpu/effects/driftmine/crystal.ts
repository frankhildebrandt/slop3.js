export const crystal = /* wgsl */ `
  @group(0) @binding(2) var seam: texture_2d<f32>;

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Surface {
    let local = corner(2u*i);
    let face = corner(2u*i+1u);
    let side = f32(id%2u)*2.-1.;
    let strip = f32((id/2u)%4u);
    let z = f32(id/8u)-11.-fract(u.past.x);
    let j = i32(floor(u.past.y+z+.5));
    let cell = vec2i(i32(strip)+select(3,19,side>.0),j);
    let stone = textureLoad(seam,cell,0);
    let az = side*(stone.y-.62)*.82;
    let size = vec3f(.17+.439*stone.y,.44+stone.x*(1.49+strip*.98),.47);
    let p = roll(local.xyz*size,az);
    let r = 1.48+strip*.681+.418*stone.y+.481*u.knobs.z;
    let world = p+vec3f(course(z)+side*r,-1.432,z-.23*strip);
    let n = roll(face.xyz,az);
    return Surface(perspective(world),vec4f(local.xyz,stone.x),n,vec4f(stone.z,world.yz,stone.y));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let cold = step(.63,v.world.w);
    let ink = mix(vec3f(.582,.194,1.091),vec3f(.047,.807,1.02),cold);
    let edgeLight = max(.0,dot(n,vec3f(.32,.79,.42)));
    let stripe = smoothstep(.39,.58,sin(p.y*16.+p.x*3.11));
    let flicker = .923+.077*cos(7.*v.local.w+u.time*1.94);
    let light = .19+.611*edgeLight+.11*stripe+.19*smoothstep(.12,.99,p.y);
    var color = ink*light*flicker*(.32+.68*v.local.w)+.124*edge(n);
    color += pow(saturate(n.y+.19*n.z),7.)*vec3f(.971,.629,1.21);
    color += .29*vec3f(1.,.65,.194)*v.world.x*exp(-.86*abs(v.world.z-1.41));
    let fog = smoothstep(-12.,-1.2,v.world.z);
    return finish(mix(vec3f(.148,.109,.371),color,fog),v.clip.xy);
  }
`

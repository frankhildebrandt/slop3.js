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
    let facet = max(abs(p.x),max(abs(.5*p.x+.866025*p.z),abs(.5*p.x-.866025*p.z)));
    let grain = hash(floor(p.xz*87.)+floor(p.y*481.)*21.);
    let band = p.y+.146*p.x-.075*p.z+.52*v.world.w+.0025*grain;
    let fold = sin(17.*band+1.3*sin(24.*band+4.*p.z));
    let stripe = .5+.5*fold;
    let vein = pow(saturate(1.-abs(fold)),9.);
    let split = pow(saturate(facet+.116*p.y),12.);
    let rift = hash(floor(vec2f(2.*p.x-p.z,band*38.+fold*.75)));
    let inclusions = vec2f(p.x-p.z,band)*vec2f(32.,51.);
    let sparkle = step(.969,hash(floor(inclusions)))*exp(-6.*length(fract(inclusions)-.5));
    let flicker = .923+.077*cos(7.*v.local.w+u.time*1.94);
    let light = .071+.497*edgeLight+.118*stripe+.23*smoothstep(.12,.99,p.y);
    var color = ink*light*flicker*(.32+.68*v.local.w)+.124*edge(n);
    let glint = vein*(.048+.096*rift)+.19*split+.071*rift+1.79*sparkle;
    color += glint*mix(ink,vec3f(.71,.876,1.09),.34);
    color += pow(saturate(n.y+.19*n.z),9.)*vec3f(.781,.432,.935);
    color += vec3f(.738,.51,.881)*exp(-108.*abs(p.y-.78));
    color *= smoothstep(-1.6,-.52,v.world.y)*.864+.136;
    color += .29*vec3f(1.,.65,.194)*v.world.x*exp(-.86*abs(v.world.z-1.41));
    let fog = smoothstep(-12.,-1.2,v.world.z);
    return pigment(mix(vec3f(.148,.109,.371),color,fog));
  }
`

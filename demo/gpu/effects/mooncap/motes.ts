export const motes = /* wgsl */ `
  @group(0) @binding(1) var patches: texture_2d<f32>;
  struct Firefly {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) glow: vec3f,
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Firefly {
    let size = textureDimensions(patches,0).x;
    let pool = id>=size*size;
    let k = id%(size*size);
    let ij = vec2u(k%size,k/size);
    let data = textureLoad(patches,vec2i(ij),0);
    let uv = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i%6u];
    let seed = hash(vec2f(ij)+29.3);
    let t = u.time*(.65+.43*seed)+seed*99.;
    let breeze = .015+u.knobs.z*.09;
    let zoom = min(1.,.94*u.size.x/u.size.y);
    let drift = vec2f(sin(t)+.26*sin(3.7*t),cos(t*1.57)*.51);
    let floorY = -.121-.283*data.z+.016*data.y;
    let lift = pow(hash(vec2f(ij)+23.17),1.65)*.61+.032;
    let head = vec2f((data.x-.5)*1.827,floorY)+.043*u.look*data.z+vec2f(0.,lift)+drift*breeze;
    let base = vec2f(head.x,floorY+.043*u.look.y*data.z);
    let w = (.014+.041*seed)*(.49+data.z);
    let position = select(head+uv*w,base+uv*vec2f(.139,.04),pool)*zoom;
    let flash = .46+.54*pow(.5+.5*sin(2.3*t),3.);
    let power = abs(data.w)*flash*select(1.,.42*max(.33,1.-lift*2.),pool);
    let enabled = data.w!=0. && (!pool || data.w<0.);
    let clip = vec4f(position*vec2f(2.*u.size.y/u.size.x,2.),0.,1.);
    return Firefly(select(vec4f(2.,2.,1.,1.),clip,enabled),uv,vec3f(power,seed,f32(pool)));
  }
  @fragment fn fragment(v: Firefly) -> @location(0) vec4f {
    let r = length(v.uv);
    let pool = v.glow.z>.5;
    let core = (1.-smoothstep(.035,.119,r))*2.42;
    let blur = .95*exp(-4.8*r);
    let halo = select(core+blur,exp(-3.6*r*r),pool)*(1.-smoothstep(.68,1.,r));
    let color = mix(vec3f(.29,1.,.48),vec3f(1.,.954,.139),v.glow.y);
    return vec4f(color,v.glow.x*halo);
  }
`

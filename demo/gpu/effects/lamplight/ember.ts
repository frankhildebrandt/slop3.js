export const ember = /* wgsl */ `
  struct Ember {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) seed: vec2f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32,@builtin(instance_index) id: u32) -> Ember {
    let center = instance(id*2u);
    let shape = instance(id*2u+1u);
    let uv = corner(i).xy;
    let scale = .226*min(1.,1.21*u.size.x/u.size.y);
    let life = fract(.267*u.time+shape.x);
    let theta = shape.y+u.time*.74;
    let up = select(-1.18, .69, abs(center.x)<1.);
    let x = center.x*.555+.35*life*cos(theta);
    let y = up+life*3.493+.09*sin(theta);
    let p = vec2f(x,y)+uv*(.024+.067*shape.x)*(.65+u.knobs.z);
    let alpha = sin(3.14159*life)*step(center.w,u.knobs.y);
    let z = .53+.126*cos(shape.y);
    return Ember(vec4f(p*scale*vec2f(2.*u.size.y/u.size.x,2.),z,1.),uv,vec2f(shape.x,alpha));
  }

  @fragment fn fragment(e: Ember) -> @location(0) vec4f {
    let d = length(e.uv);
    let rim = 1.-smoothstep(.0,.17,d);
    let tint = mix(vec3f(.262,1.,.8),vec3f(1.,.491,.186),step(.38,e.seed.x));
    return vec4f(tint,e.seed.y*(.43*exp(-4.*d)+rim));
  }
`

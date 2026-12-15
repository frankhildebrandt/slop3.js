export const spray = /* wgsl */ `
  struct Spray {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) light: f32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) index: u32) -> Spray {
    let k = f32(index);
    let a = hash(vec2f(51.,k));
    let b = hash(vec2f(k,11.));
    let c = hash(vec2f(37.,k));
    let age = fract(u.time*.621+b);
    let path = 4.*age*(1.-age);
    let energy = .51+.473*sin(u.knobs.x*3.14);
    let height = path*(.062+.462*c*c)*energy;
    let spread = a-.5;
    let center = vec2f(-.201,u.knobs.w*.114-.31);
    let p = center+vec2f(spread*(.245+age*.863),height+.061*(a-.5));
    let uv = vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.;
    let r = (.0013+.0064*b*b)*(.87-.42*path);
    let v = uv*vec2f(r,r*(1.+abs(2.*age-1.)*1.6));
    let point = p+vec2f(v.x+spread*v.y,v.y);
    let z = select(.69,.229,a>.607 || b>.789);
    return Spray(vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),z,1.),uv,.58+.38*c);
  }

  @fragment fn fragment(s: Spray) -> @location(0) vec4f {
    return vec4f(.77,.957,1.,(1.-smoothstep(.26,1.,length(s.uv)))*s.light);
  }
`

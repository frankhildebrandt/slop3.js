export const streak = /* wgsl */ `
  struct Drop {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) alpha: f32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Drop {
    let c = corner(i).xy;
    let s = instance(id*2u);
    let near = s.z*s.z;
    let fall = fract(s.y+u.time*(.78+near));
    let angle = (u.knobs.x-.5)*.75;
    let x = fract(s.x+.27*u.past.x+angle*(fall-.5)*.5)*2.66-1.33;
    let lengthY = .006+.016*near;
    let y = .565-fall*1.13+c.y*lengthY;
    let p = vec2f(x+c.x*(.00065+.00085*near)-c.y*lengthY*angle,y);
    let alpha = (.127+.19*near)*step(s.w,u.knobs.y);
    let z = select(.81,.26,near>.74);
    return Drop(vec4f(p*vec2f(2.*u.size.y/u.size.x,2.),z,1.),c,alpha);
  }

  @fragment fn fragment(v: Drop) -> @location(0) vec4f {
    let a = (1.-abs(v.uv.x))*(1.-abs(v.uv.y));
    return vec4f(.61,.928,1.,v.alpha*a);
  }
`

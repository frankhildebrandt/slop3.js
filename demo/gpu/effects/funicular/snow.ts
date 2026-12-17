export const snow = /* wgsl */ `
  fn flakes(pixel: vec2f, size: f32, speed: f32) -> f32 {
    let v = screen(pixel);
    let at = (v+vec2f(.029,.123)*speed*u.time)*size;
    let seed = hash(floor(at));
    let offset = .2*vec2f(sin(seed*61.+u.time*1.31),cos(seed*94.));
    let d = length((fract(at)-.5+offset)*vec2f(1.,.71));
    return smoothstep(.742,.99,seed)*(1.-smoothstep(.006,.069+.058*seed,d));
  }
`

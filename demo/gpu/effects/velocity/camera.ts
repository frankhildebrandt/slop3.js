import { perspective } from '../perspective.js'

/** Build both frame transforms from the same camera path, including per-frame subpixel jitter. */
export const camera = perspective + /* wgsl */ `
  fn track(time: f32, scroll: f32) -> mat4x4f {
    let path = time*17. + scroll*68.;
    let eye = vec3f(.85*sin(path*.041), .46*cos(path*.084), -path);
    let aim = eye + vec3f(.069*sin(path*.05), .055*cos(path*.066),-1.);
    let c = basis(eye, aim);
    let roll = .18*sin(time*.53) + (scroll-.5)*1.25;
    let x = c[0] * cos(roll) - c[1] * sin(roll);
    let y = c[0] * sin(roll) + c[1] * cos(roll);
    return mat4x4f(x,y,c[2],c[3]);
  }

  fn jitter(time: f32) -> vec2f {
    return (fract(time*vec2f(21.755,35.57))-.5) * (2. / u.size);
  }

  fn motion() -> mat4x4f {
    let current = track(u.time,u.travel);
    let previous = track(u.past.x,u.past.y);
    var oldProjection = projection();
    oldProjection[2] -= vec4f(jitter(u.past.x),0.,0.);
    var inverse = unproject();
    inverse[3] -= vec4f(jitter(u.time)*gate(),0.,0.);
    return oldProjection * worldToView(previous) * current * inverse;
  }
`

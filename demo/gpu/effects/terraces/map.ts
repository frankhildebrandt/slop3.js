export const atlas = /* wgsl */ `
  fn view() -> mat4x4f {
    let yaw = .68 + .14 * sin(u.time * .23) + u.look.x * .63 + (u.travel - .5) * 1.74;
    let eye = vec3f(sin(yaw), .78 - u.look.y * .28, cos(yaw)) * 64.;
    return worldToView(basis(eye, vec3f(0.)));
  }

  fn mapProjection(p: vec3f) -> vec4f {
    let q = view() * vec4f(p - vec3f(0., 4., 0.), 1.);
    let aspect = u.size.x / u.size.y;
    let height = max(82., 104. / aspect);
    let xy = q.xy / (vec2f(aspect, 1.) * height) * 2.;
    return vec4f(xy + vec2f(0., -.012), -q.z / 172., 1.);
  }
`

export const parchment = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let q = screen(pixel.xy);
    let p = q + vec2f(u.travel * .15, .023 * sin(u.time * .23));
    let a = skyCloud(p * 3.5 + vec2f(.31,-.48), 0.);
    let line = abs(fract(a * 21.) - .5);
    let contour = 1. - smoothstep(0., .055 + min(.29, 1.3 * fwidth(line)), line);
    let square = abs(fract(p * 9.) - .5);
    let grid = smoothstep(.48, .5, max(square.x, square.y));
    let drop = exp(-dot(q * vec2f(1.5,2.3), q) * 2.7);
    let tint = vec3f(.052,.29,.276) * (.69 + a * .59) + vec3f(.11,.34,.27) * (grid * .26 + contour * .22);
    return finish(tint * (1. - drop * .85), pixel.xy);
  }
`

export const dunes = /* wgsl */ `
  struct Dune { @builtin(position) clip: vec4f, @location(0) position: vec3f, @location(1) ridge: f32 }

  fn height(x: f32, z: f32) -> vec2f {
    let side = x + 1.4 * sin(z * .62 + x * .17);
    let flow = z * 1.14 + side * .48 + .56 * sin(side * .76 - z * .33);
    let ridge = sqrt(max(.0007, .5 + .5 * sin(flow)));
    let wave = .44 * sin(side * .44 - z * .26) + .17 * cos(z * 1.02 + x * .16);
    return vec2f(wave + (.96 + .28 * sin(side * .29)) * (1. - ridge), ridge);
  }

  @vertex fn mesh(@builtin(vertex_index) index: u32) -> Dune {
    let i = index / 6u;
    let uv = (vec2f(f32(i % 256u), f32(i / 256u)) + corner(index) * .5 + .5) / vec2f(256., 180.);
    let z = 1.3 + uv.y * (5. + 44. * uv.y);
    let x = (uv.x - .5) * z * desertGate() * (u.size.x / u.size.y) + desertEye().x;
    let h = height(x, z);
    let world = vec3f(x, h.x, z);
    let eye = world - desertEye();
    let aspect = u.size.x / u.size.y;
    let xy = (eye.xy - vec2f(0., cameraPitch() * z)) * 2. / (vec2f(aspect, 1.) * desertGate());
    return Dune(vec4f(xy, z - .1, z), world, h.y);
  }

  @fragment fn fragment(i: Dune) -> @location(0) vec4f {
    let p = i.position;
    let stride = .015 + .0008 * p.z;
    let dx = height(p.x + stride, p.z).x - height(p.x - stride, p.z).x;
    let dz = height(p.x, p.z + stride).x - height(p.x, p.z - stride).x;
    let n = normalize(vec3f(-dx, 2. * stride, -dz));
    let sun = normalize(vec3f(.23, .24, 1.));
    let ripple = sin(p.x * 55. - p.z * 31. + sin(p.z * 4. + p.x * 3.) * 3.);
    let soft = (1. - smoothstep(4., 9., p.z)) * .065;
    let light = max(0., dot(n, sun) + soft * ripple);
    let sand = mix(vec3f(.026,.006,.019), vec3f(.28,.046,.013), smoothstep(-.75, .42, n.z));
    let rim = exp(-i.ridge * 15.) * (.94 - .74 * smoothstep(7., 21., p.z));
    let back = exp(-abs(p.x / p.z) * 4.7);
    var color = sand * (1. + soft * ripple) + vec3f(1.,.27,.047) * light;
    color += vec3f(1.,.45,.12) * (rim * .82 + back * (.032 + .12 * light));
    color *= .68 + .6 * (1. - u.knobs.x);
    let air = 1. - exp(-p.z * (.017 + u.knobs.w * .023));
    color = mix(color, sandFog((p.xy - desertEye().xy) / p.z), air * .87);
    return finish(film(color), i.clip.xy);
  }
`

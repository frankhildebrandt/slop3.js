export const studio = /* wgsl */ `
  fn oak(p: vec2f) -> vec3f {
    let q = p * vec2f(1.3, 12.);
    let v = grit(q);
    let grain = .52 + .28 * sin(q.y * 10. + v * 6.) + .2 * sin(14.23 * q.y + 29. * v);
    return mix(vec3f(.113,.032,.009), vec3f(.57,.195,.04), grain * .44 + .52 * v);
  }

  fn shade(p: vec3f, n: vec3f, ray: vec3f, id: f32) -> vec3f {
    let sun = normalize(vec3f(-.82,.72,-.57));
    let h = reflect(ray, n);
    let k = saturate(dot(n, sun));
    let bounced = saturate(dot(n, normalize(vec3f(.3,.037,1.))));
    let light = vec3f(.35,.37,.51) + vec3f(1.2,.82,.48) * k + vec3f(.021,.095,.171) * bounced;
    let dust = hash(floor(p.xz * 366.)) * .052;
    let q = p - hub;
    let hit = armSpace(p);
    let shadeArm = length(vec2f(hit.x + hit.y * .46, max(0.,abs(hit.z-.56) - 1.06)));
    let shadow = 1. - .67 * exp(-shadeArm * 24.);
    let cavity = .35 + .65 * saturate(map(p + n * .14).x / .14);
    var albedo = vec3f(.015,.017,.026);
    if (id == 10.) {
      let edge = length(max(abs(p.xz) - vec2f(2.13,1.47), vec2f(0.)));
      let pool = 1. - .85 * exp(-edge * 3.46);
      return oak(p.xz) * (.16 + .97 * smoothstep(-1., 3., -p.x - p.z)) * pool;
    }
    if (id == 1.) { albedo = oak(p.xz + p.y); }
    if (id == 3.) {
      albedo = select(vec3f(.75,.049,.014), vec3f(.99,.23,.03), hit.z < 1.21);
      if (abs(hit.x) < .046 && hit.z > 1.46 && fract(35. * hit.z) < .43) { albedo = vec3f(.019); }
    }
    if (id == 5.) { return disc(q.xz, ray) * (.46 + .71 * light) * shadow * cavity; }
    if (id == 6.) {
      let marks = fract((atan2(q.z,q.x) - u.time * 3.49) * 28.648);
      albedo = select(vec3f(.026), vec3f(.49,.46,.36), marks < .41);
    }
    if (id == 7.) { return meters(p); }
    if (id == 8.) { return vec3f(4.,.064,.012); }
    if (id == 9.) {
      albedo = vec3f(.049,.056,.064) * (.91 + dust + .046 * sin(p.z * 774.));
      if (p.x > .91 && p.x < 2.01 && abs(p.z - .757) < .009) { albedo = vec3f(.74,.48,.21); }
    }
    if (id == 4.) {
      let stripes = smoothstep(.7, .78, sin(9. * h.x + h.y + h.z * 3.));
      let key = pow(saturate(dot(sun,h)), 26.);
      let metal = mix(vec3f(.28,.095,.039), vec3f(.3,.48,.64), smoothstep(-.23,.35,h.y));
      return (.29 + .49 * stripes + dust + key * 2.1 + smoothstep(.76,.81,h.y)) * metal * cavity + .093;
    }
    return albedo * light * cavity * shadow + .036 * pow(saturate(dot(h,sun)), 14.);
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let aspect = u.size.x / u.size.y;
    let narrow = 1. - smoothstep(.78, 1.48, aspect);
    let angle = -.38 + u.travel * .57 + .19 * u.look.x - .71 * narrow + .039 * sin(u.time * .5);
    let eye = vec3f(3.57 * sin(angle), 4.29 + .72 * u.look.y, 3.57 * cos(angle));
    let front = normalize(vec3f(-.31 * narrow, .025, .04) - eye);
    let right = normalize(cross(front,vec3f(0.,1.,0.)));
    let uv = screen(frag.xy) * max(1., 1.21 / aspect);
    let ray = normalize(front * (1.54 + .09 * sin(3.14 * u.travel)) + uv.x * right + uv.y * cross(right, front));
    let hit = trace(eye, ray);
    let p = eye + hit.x * ray;
    let n = face(p, hit.x);
    var color = shade(p, n, ray, hit.y);
    let glow = vec2f(abs(p.x - 1.468) - .49, p.z + .029);
    color += vec3f(.47,.027,.007) * exp(-13. * length(glow));
    color += vec3f(.21,.08,.022) * exp(-9. * length(max(abs(p.xz - vec2f(1.46,.396)) - vec2f(.54,.165),vec2f(0.))));
    color *= .92 + .11 * cos(p.x * 1.91 + .55) + .07 * sin(p.z);
    let image = film(adaptEye(color, u.knobs.y));
    return vec4f(contrastPrint(image), 1.);
  }
`

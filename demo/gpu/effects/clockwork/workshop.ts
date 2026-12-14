export const workshop = /* wgsl */ `
  const lamp = vec3f(-.56, .72, .39);
  const gold = vec3f(1., .52, .106);

  fn lights(p: vec2f) -> vec3f {
    let s = grit(p * vec2f(3., 1.));
    var col = mix(vec3f(.044,.015,.017), vec3f(.49,.156,.032), s * s);
    let wall = fract(p.x * 2.5);
    col *= .36 + smoothstep(.018,.1,wall) * (1. - smoothstep(.9, .994, wall));
    let r = p * vec2f(9., 6.) + vec2f(0., sin(p.x * 5.) * .47);
    let seed = hash(floor(r));
    let d = length(fract(r) - .5);
    let blur = .15 + .16 * hash(floor(r) - 3.);
    let gleam = (1. - smoothstep(blur * .61, blur, d)) * .44 + .52 * exp(-d * 6.);
    col += select(gold, vec3f(.19,.49,.71), seed > .83) * gleam * smoothstep(.42, .94, seed);
    let fade = mix(vec3f(.49, .54, .88), vec3f(.97, .86, .71), smoothstep(-.35, .17, p.y));
    return col * fade * (.35 + .72 * smoothstep(-.53, .11, p.y)) + vec3f(.006, .012, .024);
  }

  fn bench(p: vec3f) -> vec3f {
    let s = p.xz + vec2f(0., rig.angle * .2);
    let grain = grit(s * vec2f(9., .76));
    let line = fract(s.x * .67 + .009 * grain);
    let knot = sin(grain * 40.) * .047;
    let timber = mix(vec3f(.11,.028,.019), vec3f(.59,.238,.071), grain + knot);
    var col = timber * (.52 + .48 * smoothstep(.0, .023, line));
    let bounce = max(0., 1. - .39 * abs(p.x));
    col = mix(col, vec3f(.008,.049,.22), bounce * exp(-.83 * abs(p.z)));
    col *= 1. - .81 * exp(-1.96 * dot(p.xz, p.xz));
    for (var i = 0; i < 2; i++) {
      let v = rig.limbs[i].ankle;
      let q = p.xz - vec2f(f32(i) * .652 - .326, v.y + .09);
      let depth = max(.0, rig.bob + v.x + .98);
      col *= 1. - .93 * exp(-dot(q, q * vec2f(13., 6.)) - 12. * depth);
    }
    return col * (1.19 - .45 * smoothstep(1., 4., length(p.xz)));
  }

  fn materials(point: vec3f, ray: vec3f, n: vec3f, m: f32) -> vec3f {
    let p = point - vec3f(0., rig.bob, 0.);
    let light = normalize(lamp);
    let env = reflect(ray, n);
    let mirror = smoothstep(.88, .96, dot(env, light));
    let edge = pow(1. - saturate(dot(n, -ray)), 3.);
    let rim = saturate(dot(n, normalize(vec3f(.64,.29,-.81))));
    let key = saturate(dot(n, light));
    let ao = .43 + .57 * saturate(map(point + n * .18).x * 5.6);
    let scratches = hash(floor(p.xy * 147.) + floor(p.z * 146.)) * .024;
    let strip = 1. - smoothstep(.02, .19, abs(env.x + .78));
    let table = smoothstep(-.38, -.31, env.y);
    let silver = select(vec3f(.28,.096,.042), vec3f(.68,.82,.95), env.y > 0.);
    let reflection = silver * (strip + mirror * 3. + .41 * table + .62 * edge);
    var albedo = vec3f(.009,.096,.54);
    if (m == 2. || m == 4.) {
      let metal = select(gold, vec3f(.59,.71,.78), m == 4.);
      return metal * (reflection + .095 + key * .52 + rim * 1.8 + scratches) * ao;
    }
    if (m == 5.) {
      let glass = visor(p);
      let gaze = vec2f(abs(glass.x) - .36, glass.y) - vec2f(0., .009);
      let iris = smoothstep(.074, .088, length(gaze));
      let dotLight = 1. - smoothstep(.018, .024, length(gaze - vec2f(-.025, .032)));
      return vec3f(.018, .08, .123) + vec3f(.21, 1.23, 1.58) * iris + dotLight;
    }
    if (m == 6.) { return vec3f(3., .43, .037); }
    if (m == 3.) {
      albedo = vec3f(.008,.013,.023);
      let dial = p.xy - vec2f(0.,.395);
      if (length(dial) < .198 && p.z > .4) {
        let pointer = turn(-rig.angle) * dial;
        let ticks = smoothstep(.146,.151,length(dial)) * smoothstep(.64,.8,cos(atan2(dial.y,dial.x)*16.));
        let needle = select(0.,1.,pointer.x > -.034 && abs(pointer.y) < .015);
        return albedo + gold * (1.77 * needle + ticks + .12);
      }
    }
    let lightColor = vec3f(1.,.82,.68) * key + vec3f(.17,.39,.7) * (.52 + n.y * .31);
    return (albedo * lightColor + reflection * .21 + gold * rim * rim * .7 + scratches * .45) * ao;
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let a = mix(.08,.87,u.travel) - .18 * u.look.x;
    let eye = vec3f(-5.6 * sin(a), 1.36 + .5 * u.look.y, 5.6 * cos(a));
    let front = normalize(vec3f(0., .536, 0.) - eye);
    let right = normalize(cross(front,vec3f(0., 1., 0.)));
    let uv = screen(frag.xy) * max(1., .91 * u.size.y / u.size.x);
    let ray = normalize(front * 1.18 + uv.x * right + uv.y * cross(right, front));
    let hit = trace(eye, ray);
    let pos = eye + ray * hit.x;
    let floorT = (-1.187 - eye.y) / min(-.001, ray.y);
    var col = lights(uv + vec2f(a * .51, .0));
    if (hit.y > 0. && hit.x < floorT) {
      col = materials(pos, ray, face(pos, hit.x), hit.y);
      let mask = visor(pos - vec3f(0., rig.bob, 0.));
      col += vec3f(.036,.61,1.) * exp(-10. * length(vec3f(abs(mask.x)-.36,mask.y,mask.z-.65))) * rig.open;
    } else if (floorT < 10.) {
      col = mix(bench(eye + ray * floorT), col, smoothstep(7.5, 10., floorT));
    }
    let tip = vec3f(.41, 2.27 + rig.bob, .035) - eye;
    col += vec3f(1., .2, .014) * .83 * exp(-11. * length(cross(tip, ray)));
    col += motes(uv * 12. + vec2f(.16,-.42) * u.time, u.time) * gold * .77;
    return finish(film(col * 1.23), frag.xy);
  }
`

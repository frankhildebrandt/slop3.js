export const boatVertices = 6 * (2 * 16 * 24 + 48 * 8 + 5 * 8 + 8)

export const fleet = /* wgsl */ `
  struct SurfacePoint {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f,
    @location(1) color: vec3f,
    @location(2) cloth: vec3f,
  }

  fn yard(part: u32, c: vec2f) -> vec3f {
    let high = vec3f(.12, 6.58, 0.);
    let starts = array<vec3f, 5>(vec3f(.12, .24, 0.), vec3f(-2.5,.91,.05),
      vec3f(2.86,.57,0.), vec3f(-2.55, .5,.04), vec3f(.12, 1.05, 0.));
    let ends = array<vec3f, 5>(high, vec3f(.14,.92,0.), high, high, vec3f(.18, .45, .58));
    let radius = array<f32, 5>(.042,.035,.009,.008,.012)[part];
    let normal = normalize(ends[part] - starts[part]);
    let axis = normalize(cross(normal, vec3f(0.,0.,1.)));
    return mix(starts[part], ends[part], c.y) +
      (axis * cos(c.x * 6.283185) + cross(normal, axis) * sin(c.x * 6.283185)) * radius;
  }

  @vertex fn mesh(@builtin(vertex_index) vertexIndex: u32, @builtin(instance_index) boatIndex: u32) -> SurfacePoint {
    let boat = nav.boats[boatIndex];
    let id = vertexIndex / 6u;
    let c = corner(vertexIndex) * .5 + .5;
    var local: vec3f;
    var color = trim(boat.rotation.w);
    var fabric = vec3f(0.);
    if (id < 768u) {
      let jib = id >= 384u;
      let uv = (vec2f(f32(id % 16u), f32((id / 16u) % 24u)) + c) / vec2f(16., 24.);
      let v = uv.y;
      let height = select(6.34, 5.88, jib);
      let span = select(-2.53, 2.46, jib) * (1. - v) * (1. + .19 * sin(v * 3.14159));
      let x = select(.066, .205, jib) + span * uv.x;
      let y = mix(select(.96, .84, jib), height, v) + .063 * uv.x;
      let curve = sin(3.14159 * uv.x) * .18 * abs(span);
      let flutter = .018 * sin(v * 23. - u.time * 3.7 + boat.rotation.w) * uv.x;
      let z = curve * (1. + .61 * nav.wind.y) + flutter + uv.x * span * nav.wind.y * .23;
      local = vec3f(x, y, z);
      fabric = vec3f(uv, select(1., 2., jib));
    } else if (id < 1152u) {
      let j = id - 768u;
      let uv = (vec2f(f32(j % 48u), f32(j / 48u)) + c) / vec2f(48., 8.);
      let angle = uv.x * 6.2831853;
      let y = min(1., uv.y * 8. / 7.);
      let width = (.68 + .32 * sqrt(y)) * saturate((1. - uv.y) * 8.);
      let x = cos(angle);
      local = vec3f(x * width * 2.82, -.59 + y * 1.06 + .21 * x * x,
        sin(angle) * (.67 - .2 * x) * width);
      color = select(vec3f(.025,.062,.11), vec3f(1.,.89,.71), y > .56);
      if (j / 48u == 5u) { color = trim(boat.rotation.w); }
      if (j / 48u == 7u) { color = vec3f(.27,.105,.031); }
    } else if (id < 1192u) {
      local = yard((id - 1152u) / 8u, vec2f((f32(id % 8u) + c.x) * .125, c.y));
      color = vec3f(.018,.045,.077);
    } else {
      let x = (f32(id % 8u) + c.x) * .125;
      local = vec3f(.12 - x * .88, 6.58 - .29 * c.y * (1. - x), sin(x * 7. - u.time * 5.) * .12 * x);
      color = vec3f(1.,.56,.03);
    }
    let yaw = rotate(boat.rotation.z) * local.xz;
    let roll = rotate(-boat.rotation.y) * vec2f(local.y, yaw.y);
    let pitch = rotate(boat.rotation.x) * vec2f(yaw.x, roll.x);
    let world = boat.position.xyz + vec3f(pitch, roll.y) * boat.position.w;
    return SurfacePoint(projection() * worldToView(camera()) * vec4f(world, 1.), world, color, fabric);
  }

  @fragment fn fragment(in: SurfacePoint) -> @location(0) vec4f {
    let n = normalize(cross(dpdx(in.world), dpdy(in.world)));
    let lighting = abs(dot(n, sun()));
    let cloth = in.cloth.xy;
    let jib = in.cloth.z > 1.5;
    var color = in.color * (.39 + .56 * lighting);
    if (in.cloth.z > .5) {
      let line = cloth.y + cloth.x * .098;
      let white = (line > .18 && line < .234) || (line > .26 && line < .285) || (line > .76);
      let fabric = select(in.color, vec3f(1.,.973,.89), white != jib);
      let stitch = step(.961, fract(cloth.y * 9. + cloth.x * .056));
      let buoy = length((cloth - vec2f(.43, .47)) * vec2f(.31, 1.));
      let ring = smoothstep(.04,.044,buoy) * (1. - smoothstep(.056,.06,buoy));
      let emblem = select(ring, 0., jib);
      color = mix(fabric, vec3f(1.), emblem) * (.51 + .94 * lighting - .11 * stitch);
      color += vec3f(.07,.031,.012) * sin(cloth.x * 3.);
    }
    let fog = smoothstep(12., 45., length(in.world - camera()[3].xyz)) * .57;
    return finish(film(mix(color, vec3f(.48,.72,.83), fog)), in.clip.xy);
  }
`

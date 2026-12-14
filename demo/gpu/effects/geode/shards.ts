export const geometry = { vertices: 6 * 6 * 4, instances: 202 }

export const cavern = /* wgsl */ `
  fn caveCamera() -> mat4x4f {
    let a = (u.travel - .5) * .94 + u.look.x * .24 + .073 * sin(u.time * .27);
    let p = vec3f(sin(a) * 11.8, 3.83 + u.look.y, cos(a) * 11.8);
    return basis(p, vec3f(0.,2.53,0.));
  }

  fn lightSpace(p: vec3f) -> vec3f {
    let light = normalize(vec3f(-.93 + .18 * sin(u.time * .43), .96, -.41));
    let axis = normalize(cross(vec3f(0.,1.,0.), light));
    return vec3f(dot(p, axis) * .059, dot(p, cross(light, axis)) * .059, .54 - dot(p, light) * .031);
  }
`

export const crystals = /* wgsl */ `
  struct Shard {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f, @location(1) facet: vec2f, @location(2) tag: vec2f
  }

  fn prism(vertexIndex: u32, instance: u32) -> Shard {
    let i = f32(instance);
    let id = vertexIndex / 6u;
    let ij = vec2f(f32(id % 6u), f32(id / 6u)) + corner(vertexIndex) * .5 + .5;
    let a = hash(vec2f(i,2.));
    let b = hash(vec2f(i,72.));
    let c = hash(vec2f(i,37.));
    let theta = select(i * 2.39996, 1.03 + fract(i * .61803) * 4.22, i >= 137.);
    let axis = vec2f(sin(theta), cos(theta));
    var root = vec3f(axis.x,0.,axis.y) * (.29 + sqrt(i) * .39);
    var lengthY = 1.09 + 2.84 * a;
    var diameter = .21 + .53 * b;
    var lean = axis * (.29 + .91 * c);
    if (i == 0.) {
      root = vec3f(-.3,-.01,-.57);
      lengthY = 6.35;
      lean = vec2f(.12,.03);
      diameter = 1.23;
    } else if (i <= 4.) {
      lengthY = 3.24 + 1.93 * a;
      diameter = .63 + .23 * b;
      lean *= .73;
    } else if (i < 27.) {
      lengthY *= .83 - .35 * max(0., axis.y);
    } else if (i < 137.) {
      root = vec3f(axis.x,0.,axis.y) * (2. + a * 5.7);
      lengthY = .24 + c * c * 1.35;
      diameter = .088 + b * .33;
    } else {
      let radius = 9.1 + 3. * a;
      root = vec3f(axis.x * radius, 0., axis.y * radius);
      root.z = min(root.z, 5.);
      diameter = .82 + b * 1.67;
      lengthY = 4. + c * 8.;
      lean = -axis * .22;
      if (i > 173.) {
        root.y = 12.;
        lengthY = -3. - 5.36 * c;
        lean *= 2.;
      }
    }
    let row = u32(ij.y);
    let tilt = normalize(vec3f(lean.x, 1., lean.y));
    let side = normalize(cross(tilt, vec3f(0.,0.,1.)));
    let angle = ij.x * 1.04719755 + b * 5.;
    let cornerDir = cos(angle) * side + sin(angle) * cross(tilt, side);
    let distance = array<f32,5>(.77, 1., 1., .91, 0.)[row] * diameter;
    let h = array<f32,5>(-.2, .06, .71, .77, 1.)[row];
    let raise = select(0., dot(cornerDir, vec3f(.067,0.,.035)), row == 2u || row == 3u);
    let p = root + tilt * lengthY * (h + raise) + cornerDir * distance;
    return Shard(vec4f(p, 1.), p, vec2f(ij.x, h + raise), vec2f(i, c));
  }
`

export const depth = crystals + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) j: u32) -> @builtin(position) vec4f {
    return vec4f(lightSpace(prism(i, j).world), 1.);
  }
  @fragment fn fragment() {}
`

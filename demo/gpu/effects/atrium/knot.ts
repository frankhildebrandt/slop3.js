/** A tubular trefoil with a continuous moving frame, analytic normals and a polished brass inlay. */
export const knot = /* wgsl */ `
  struct Knot {
    @builtin(position) position: vec4f,
    @location(0) point: vec3f,
    @location(1) normal: vec3f,
    @location(2) uv: vec2f
  }
  fn spin(a: f32) -> mat2x2f {
    return mat2x2f(cos(a),sin(a),-sin(a),cos(a));
  }
  fn trefoil(t: f32) -> vec3f {
    let r = .84 + .37 * cos(3.*t);
    let xy = vec2f(cos(2.*t),sin(2.*t))*r;
    return vec3f(xy,.53 * sin(3.*t));
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Knot {
    let cell = i / 6u;
    let uv = (vec2f(f32(cell/36u),f32(cell%36u)) + corner(i)*.5+.5) / vec2f(224.,36.);
    let t = uv.x*6.2831853;
    let center = trefoil(t);
    let tangent = normalize(trefoil(t+.001) - trefoil(t-.001));
    let axis = normalize(cross(tangent,vec3f(0.,0.,1.)));
    let a = uv.y * 6.2831853;
    let normal = cos(a)*axis + sin(a)*cross(tangent,axis);
    let roll = spin(u.time*.13+.46);
    let yaw = spin(.24*sin(u.time*.53)+(u.travel-.5)*2.3);
    let point = center + normal*.226;
    let p = vec3f(roll * point.xy,point.z);
    let n = vec3f(roll * normal.xy,normal.z);
    let world = vec3f(yaw*p.xz,p.y).xzy + vec3f(0.,2.45+.08*sin(u.time*1.3),-1.45);
    let clip = projection() * worldToView(gallery()) * vec4f(world,1.);
    return Knot(clip,world,vec3f(yaw*n.xz,n.y).xzy,uv);
  }
  @fragment fn fragment(in: Knot) -> @location(0) vec4f {
    let n = normalize(in.normal);
    let eye = normalize(gallery()[3].xyz - in.point);
    let ray = reflect(-eye,n);
    let sun = normalize(vec3f(-.6,.72,.35));
    let diffuse = max(0., dot(n,sun));
    let rim = pow(1.-saturate(dot(n,eye)),4.);
    let stripe = smoothstep(.88,.964,cos((in.uv.y*4. + in.uv.x*5.)*6.283));
    let gold = vec3f(1.,.48,.074);
    let enamel = vec3f(.0015,.076,.118) * (1.+.3*cos(in.uv.x*74.));
    let tint = mix(enamel,gold,stripe);
    let window = smoothstep(-.06,.92,cos(atan2(ray.x,ray.z)*7.))*smoothstep(.05,.53,ray.y);
    let reflected = vec3f(.98,.79,.58) * window + vec3f(.25,.74,1.)*smoothstep(.8,.96,ray.y);
    let glint = pow(saturate(dot(sun,ray)),24.)*3.;
    let coat = (.46 + 1.7*diffuse) * tint;
    let bright = mix(vec3f(1.),gold,stripe) * (glint + reflected*(.15 + rim*.44) + rim*.41);
    return vec4f(coat+bright,1.);
  }
`

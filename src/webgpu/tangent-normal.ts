/** Derive the tangent basis from bottom-left UVs and view position using fragment derivatives. */
export const tangentNormalWgsl = /* wgsl */ `
fn tangentNormal(viewPosition: vec3f, viewNormal: vec3f, uv: vec2f, slope: vec2f,
    worldToView: mat4x4f, worldNormal: vec3f, flatten: f32) -> vec3f {
  let n = normalize(viewNormal);
  let a = cross(-dpdy(viewPosition), n);
  let b = cross(n, dpdx(viewPosition));
  let dx = dpdx(uv);
  let dy = -dpdy(uv);
  let t = a * dx.x + b * dy.x;
  let u = a * dx.y + b * dy.y;
  let m = max(dot(t, t), dot(u, u));
  let scale = select(inverseSqrt(m), 0., m == 0.);
  let tbn = mat3x3f(t * scale, u * scale, n);
  let z = sqrt(max(1. - dot(slope, slope), 0.));
  let direction = vec3f(slope, select(z, 1., m == 0. && z == 0.));
  let mapped = normalize(tbn * ((direction * .5 + .5) * 2. - 1.));
  let world = normalize((vec4f(mapped, 0.) * worldToView).xyz);
  return normalize(mix(world, normalize(worldNormal), flatten));
}
`

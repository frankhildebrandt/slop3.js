/** Add a parhelion pair and ice halo around a sun above the horizon. Angles are in radians. */
export const sunDogsWgsl = /* wgsl */ `
  fn sunDogs(ray: vec3f, sun: vec3f, angleRadians: f32) -> vec3f {
    let facing = dot(ray, sun);
    if (facing < .87 && angleRadians <= .383) { return vec3f(0.); }
    let angle = abs(acos(clamp(facing, -1., 1.)) - angleRadians);
    let dog = exp(-pow(abs(ray.y - sun.y) * 42., 2.)) * exp(-angle * 32.);
    return (vec3f(.29, .51, .72) * exp(-angle * 76.) + vec3f(1.06, .65, .24) * dog) * smoothstep(.04, .38, sun.y);
  }
`

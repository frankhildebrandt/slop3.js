export interface AtlasLayout {
  /** Square texture width, interior tile width and per-side padding, in pixels. */
  size: number
  tile: number
  gutter: number
}

/** Follow a view ray through atlas alpha, leaving two guard texels for gradient filtering. */
export function parallaxWgsl({ size, tile, gutter }: AtlasLayout) {
  if (![size, tile, gutter].every(Number.isSafeInteger) || tile < 1 || gutter <= 2 || tile + 2 * gutter > size) {
    throw new RangeError('A tile with at least three padding texels per edge must fit in the atlas.')
  }
  return /* wgsl */ `
  fn blockRelief(coords: vec2f, position: vec3f, n: vec3f, enabled: f32, atlas: texture_2d<f32>, linear: sampler) -> vec2f {
    if (enabled == 0.) { return coords; }
    let dx = dpdx(coords);
    let dy = dpdy(coords);
    let t0 = cross(dpdy(position), n);
    let t1 = cross(n, dpdx(position));
    let scale = ${tile / size};
    let weight = 1. - smoothstep(1. / 96., 1. / 40., max(length(dx), length(dy)) / scale);
    if (weight == 0.) { return coords; }
    let tangent = t0 * dx.x + t1 * dy.x;
    let bitangent = t0 * dx.y + t1 * dy.y;
    let magnitude = max(length(tangent), length(bitangent));
    let eye = normalize(-position);
    let facing = dot(eye, n);
    if (facing <= .05 || magnitude < 1.e-12) { return coords; }
    let direction = vec2f(dot(eye, tangent), dot(eye, bitangent)) / magnitude;
    var shift = direction * (.045 * scale * weight / max(facing, .25));
    shift *= min(1., ${(gutter - 2) / size} / max(length(shift), 1.e-6));
    let layer = 1. / mix(32., 8., facing);
    var point = coords;
    var previous = 0.;
    for (var i = 0.; i <= 32.; i += 1.) {
      let above = saturate((1. - textureSampleGrad(atlas, linear, point, dx, dy).a) * 2.008) - i * layer;
      if (above <= 0.) {
        return point + shift * layer * saturate(-above / max(previous - above, .00001));
      }
      previous = above;
      point -= shift * layer;
    }
    return point;
  }
`
}

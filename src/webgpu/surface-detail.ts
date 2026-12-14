import { detailDimensions, type DetailLayout } from '../tile-layout.js'

/** Return brightness, two normal slope offsets and dry roughness for the selected material. */
export function surfaceGrainWgsl(layout: DetailLayout) {
  const { size, tile, gutter, stride, columns, slots, padding, scale } = detailDimensions(layout)
  return /* wgsl */ `
  fn surfaceGrain(coords: vec2f, size: f32, roughness: f32, detail: texture_2d<f32>, linear: sampler) -> vec4f {
    let unchanged = vec4f(0., 0., 0., roughness);
    if (size <= 0.) { return unchanged; }
    let atlas = vec2f(coords.x, 1. - coords.y);
    let dx = dpdx(atlas) * ${(size / tile).toFixed(3)};
    let dy = dpdy(atlas) * ${(size / tile).toFixed(3)};
    let span = max(length(dx), length(dy));
    let extent = vec2f(textureDimensions(detail, 0));
    let hires = extent.x > size;
    let weight = 1. - select(smoothstep(.009, .045, span),
      smoothstep(${padding / 4}, ${padding / 2}, span), hires);
    if (weight <= 0.) { return unchanged; }
    let tile = floor(atlas * ${columns}.);
    let limit = min(extent, vec2f(${columns}.));
    if (any(tile < vec2f(0.)) || any(tile >= limit)) { return unchanged; }
    let slot = i32(textureLoad(detail, vec2i(tile), 0).a * 255. + .5);
    if (slot <= 0 || slot >= ${slots ** 2}) { return unchanged; }
    let local = (atlas * ${size}. - tile * ${stride}. - ${gutter}.) / ${tile}.;
    if (hires) {
      let cell = vec2f(f32(slot % ${slots}), f32(slot / ${slots})) / ${slots}.;
      let point = cell + (fract(local) + ${padding}) * ${scale};
      let pixel = textureSampleGrad(detail, linear, point, dx * ${scale}, dy * ${scale});
      let brightness = pixel.r * (255. / 128.) - 1.;
      let slope = pixel.gb * (255. / 128.) - 1.;
      return vec4f(brightness * weight, slope * (.6 * weight), mix(roughness, pixel.a, .6 * weight));
    }
    if (slot > 3) { return unchanged; }
    let family = slot - 1;
    let offset = vec2f(1. / size, 0.);
    let value = textureSampleGrad(detail, linear, local, dx, dy)[family];
    let right = textureSampleGrad(detail, linear, local + offset, dx, dy)[family];
    let above = textureSampleGrad(detail, linear, local - offset.yx, dx, dy)[family];
    let grain = vec3f((value - .5) * .45, (value - right) * 1.7, (value - above) * 1.7) * weight;
    return vec4f(grain, roughness);
  }
`
}

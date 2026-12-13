import { dimensions, type TileLayout } from './tile-layout.js'

interface DetailLayout extends TileLayout {
  /** Slots per side of the detail texture, including the reserved lookup slot. */
  slots?: number
  /** Border as a fraction of an unpadded detail tile. */
  padding?: number
}

/** Return brightness, two normal slope offsets and dry roughness for the selected material. */
export function surfaceGrainWgsl({ slots = 4, padding = 1 / 32, ...atlas }: DetailLayout) {
  const { size, tile, gutter, stride, columns } = dimensions(atlas)
  if (!Number.isInteger(slots) || slots < 2 || slots > 16 || !Number.isFinite(padding) ||
    Math.fround(padding / 4) <= 0 || padding > .5) {
    throw new RangeError('Expected 2 to 16 slots per side and padding in (0, 0.5].')
  }
  const scale = 1 / (slots * (1 + 2 * padding))
  return /* wgsl */ `
  fn surfaceGrain(coords: vec2f, size: f32, roughness: f32, detail: texture_2d<f32>, linear: sampler) -> vec4f {
    let unchanged = vec4f(0., 0., 0., roughness);
    if (size <= 0.) { return unchanged; }
    let atlas = vec2f(coords.x, 1. - coords.y);
    let dx = dpdx(atlas) * ${(size / tile).toFixed(3)};
    let dy = dpdy(atlas) * ${(size / tile).toFixed(3)};
    let span = max(length(dx), length(dy));
    let hires = f32(textureDimensions(detail, 0).x) > size;
    let weight = 1. - select(smoothstep(.009, .045, span),
      smoothstep(${padding / 4}, ${padding / 2}, span), hires);
    if (weight <= 0.) { return unchanged; }
    let tile = floor(atlas * ${columns}.);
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

import { dimensions, type TileLayout } from '../tile-layout.js'

/** Retain luminance variations when recoloring a material with a per-tile palette. */
export const tileTintWgsl = /* wgsl */ `
  fn rockColor(color: vec3f, cell: vec2i, alpine: f32, palette: texture_2d<f32>) -> vec3f {
    if (alpine < .5) { return color; }
    let grade = textureLoad(palette, cell, 0);
    if (grade.a <= 0.) { return color; }
    let grain = dot(color, vec3f(.2126, .7152, .0722)) / grade.a;
    return grade.rgb * mix(1., clamp(grain, 0., 4.5), .82);
  }
`

/** Repeat tiles with gradients from the continuous coordinates. Include tileTintWgsl once in the same shader. */
export function atlasTilesWgsl(layout: TileLayout) {
  const { columns, stride, gutter, tile, size } = dimensions(layout)
  return /* wgsl */ `
  fn overviewBlock(base: vec3f, uv: vec2f, tile: f32, shade: f32, weight: f32, cutout: bool,
      atlas: texture_2d<f32>, atlasSampler: sampler, alpine: f32, palette: texture_2d<f32>) -> vec4f {
    let dx = dpdx(uv);
    let dy = dpdy(uv);
    let detail = (1. - smoothstep(.28, .9, max(length(dx), length(dy)))) * weight;
    if (detail <= 0.) { return vec4f(base, 1.); }
    let index = u32(tile + .5);
    let cell = vec2u(index % ${columns}u, index / ${columns}u);
    let pixel = vec2f(cell) * ${stride}. + ${gutter}. + vec2f(fract(uv.x), 1. - fract(uv.y)) * ${tile}.;
    let coords = vec2f(pixel.x, ${size}. - pixel.y) / ${size}.;
    let texel = textureSampleGrad(atlas, atlasSampler, coords, dx * ${tile / size}, dy * ${tile / size});
    let color = rockColor(texel.rgb, vec2i(cell), alpine, palette);
    return vec4f(mix(base, color * shade, detail), select(1., texel.a, cutout && detail > .5));
  }
`
}

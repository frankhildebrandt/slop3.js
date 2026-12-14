import { fieldSize, level } from './field-layout.js'

export interface TerrainLayout { columns: number; sectionSize: number; base: number }

/** Blend atlas colors into a height survey. Include tileTintWgsl and sample implicit textures before this call. */
export function terrainBlendWgsl({ columns, sectionSize, base }: TerrainLayout) {
  return /* wgsl */ `
  fn groundColor(paint: vec3f, coords: vec2f, world: vec3f, sky: f32, pixel: vec2f, alpine: f32,
      palette: texture_2d<f32>, eye: vec3f, radius: f32, corner: vec2f, size: vec2f, spacing: f32,
      blocks: texture_2d<f32>, heights: texture_2d<f32>, albedo: texture_2d<f32>, edge: texture_2d<f32>, linear: sampler) -> vec3f {
    let cell = vec2i(vec2f(coords.x, 1. - coords.y) * ${fieldSize(columns)}.);
    let color = rockColor(paint, cell, alpine, palette);
    if (radius <= 0. || sky <= .35) { return color; }
    let r = distance(eye, world);
    if (r <= 16.) { return color; }
    let fade = smoothstep(radius - clamp(radius * .28, 12., 64.), radius, r);
    let seam = 1. - smoothstep(0., ${2 * fieldSize(sectionSize)}., abs(r - radius));
    let local = world.xz - corner;
    let boundary = textureSampleLevel(edge, linear, local / size, 0.).r;
    let stream = 1. - smoothstep(.04, .88, abs(boundary * 2. - 1.));
    let blend = max(max(stream, seam), fade) * smoothstep(16., 32., r);
    if (blend <= 0.) { return color; }
    let tile = textureLoad(blocks, cell, 0);
    let grain = fract(52.9829189 * fract(dot(floor(pixel), vec2f(.06711056, .00583715))));
    if (tile.a > .75) {
      let uv = (local / spacing + .5) / vec2f(textureDimensions(heights));
      let height = dot(textureSampleLevel(heights, linear, uv, 0.).rg, vec2f(255., 65280.)) + (${level(base)});
      let delta = abs(height - world.y);
      let terrain = 1. - smoothstep(20., 44., delta);
      if (grain < fade * terrain) { discard; }
      let weight = max(sqrt(fade) * terrain, blend * (1. - smoothstep(2., 14., delta)));
      return mix(color, textureSampleLevel(albedo, linear, uv, 0.).rgb, .64 * weight);
    }
    if (tile.a > .4) {
      if (grain < fade) { discard; }
      return mix(color, tile.rgb, .75 * blend);
    }
    if (tile.a > 0. && grain < max(fade, stream * smoothstep(16., 32., r))) { discard; }
    return color;
  }
`
}

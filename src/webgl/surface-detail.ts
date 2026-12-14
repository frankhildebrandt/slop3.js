import { detailDimensions, type DetailLayout } from '../tile-layout.js'

/** Decode gain and tangent slopes around byte 128. Blend roughness separately using the same footprint. */
export const microDetailGlsl = /* glsl */ `
  struct S3Detail {
    float gain;
    vec2 slope;
    float roughness;
    float blend;
  };

  S3Detail s3MicroDetail(vec4 detail, float weight) {
    float gain = 1.0 + (detail.r * (255.0 / 128.0) - 1.0) * weight;
    float blend = 0.6 * weight;
    return S3Detail(gain, (detail.gb * (255.0 / 128.0) - 1.0) * blend, detail.a, blend);
  }
`

/** Choose a grain channel or a padded material slot. Use gradients from the continuous atlas UV. */
export function surfaceDetailGlsl(layout: DetailLayout) {
  const { size, tile, gutter, stride, columns, slots, padding, scale } = detailDimensions(layout)
  return /* glsl */ `
  float s3DetailGrain(highp sampler2D image, vec2 uv, vec2 dx, vec2 dy, int slot) {
    vec3 grain = textureGrad(image, uv, dx, dy).rgb;
    return grain[slot - 1] - 0.5;
  }

  S3Detail s3SurfaceDetail(highp sampler2D blockDetail, vec2 coords, float resolution, bool slopes) {
    S3Detail plain = S3Detail(1., vec2(0.), 0., 0.);
    if (resolution <= 0.) return plain;
    vec2 atlasUV = vec2(coords.x, 1.0 - coords.y);
    vec2 dx = dFdx(atlasUV) * ${(size / tile).toFixed(3)};
    vec2 dy = dFdy(atlasUV) * ${(size / tile).toFixed(3)};
    float span = max(length(dx), length(dy));
    ivec2 extent = textureSize(blockDetail, 0);
    bool hires = float(extent.x) > resolution;
    float weight = 1.0 - (hires ? smoothstep(${padding / 4}, ${padding / 2}, span) : smoothstep(0.009, 0.045, span));
    if (weight <= 0.0) return plain;
    ivec2 tile = ivec2(floor(atlasUV * ${columns}.0));
    ivec2 limit = min(extent, ivec2(${columns}));
    if (any(lessThan(tile, ivec2(0))) || any(greaterThanEqual(tile, limit))) return plain;
    int slot = int(texelFetch(blockDetail, tile, 0).a * 255.0 + 0.5);
    if (slot <= 0 || slot >= ${slots ** 2}) return plain;
    vec2 uv = (atlasUV * ${size}.0 - vec2(tile) * ${stride}.0 - ${gutter}.0) / ${tile}.0;
    if (hires) {
      vec2 cell = vec2(slot % ${slots}, slot / ${slots}) / ${slots}.0;
      vec2 point = cell + (fract(uv) + ${padding}) * ${scale};
      return s3MicroDetail(textureGrad(blockDetail, point, dx * ${scale}, dy * ${scale}), weight);
    }
    if (slot > 3) return plain;
    float grain = s3DetailGrain(blockDetail, uv, dx, dy, slot);
    plain.gain = 1.0 + grain * weight * 0.45;
    if (slopes) {
      vec2 offset = vec2(1.0 / resolution, 0.0);
      float right = s3DetailGrain(blockDetail, uv + offset, dx, dy, slot);
      float upper = s3DetailGrain(blockDetail, uv - offset.yx, dx, dy, slot);
      plain.slope = vec2(grain - right, grain - upper) * weight * 1.7;
    }
    return plain;
  }
`
}

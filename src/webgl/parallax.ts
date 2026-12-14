export { tangentFrameGlsl } from './tangent-normal.js'

/** Sample depth from alpha with the continuous footprint, even inside the adaptive loop. */
export const parallaxGlsl = /* glsl */ `
  float s3ReliefDepth(highp sampler2D atlas, vec2 uv, vec2 dx, vec2 dy) {
    return clamp((1.0 - textureGrad(atlas, uv, dx, dy).a) * 2.008, 0.0, 1.0);
  }

  vec2 s3Parallax(highp sampler2D atlas, vec2 uv, vec3 position, vec3 normal, float tile, float depth, float limit) {
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    mat3 frame = s3TangentFrame(dx, dy, dFdx(position), dFdy(position), normal);
    float texels = max(length(dx), length(dy)) / tile;
    float weight = 1.0 - smoothstep(1.0 / 96.0, 1.0 / 40.0, texels);
    if (weight <= 0.0 || depth <= 0.0 || limit <= 0.0 || dot(position, position) == 0.) return uv;
    vec3 view = normalize(-position) * frame;
    if (view.z <= 0.05 || dot(view.xy, view.xy) == 0.) return uv;
    vec2 shift = view.xy / max(view.z, 0.25) * depth * weight;
    shift *= min(1.0, limit / max(length(shift), 1e-6));
    float layers = mix(32.0, 8.0, view.z);
    vec2 stride = shift / layers;
    float layer = 1.0 / layers;
    float rayDepth = 0.0;
    vec2 point = uv;
    float surface = s3ReliefDepth(atlas, point, dx, dy);
    for (int i = 0; i < 32; i++) {
      if (rayDepth >= surface) break;
      point -= stride;
      rayDepth += layer;
      surface = s3ReliefDepth(atlas, point, dx, dy);
    }
    vec2 previous = point + stride;
    float after = surface - rayDepth;
    float before = s3ReliefDepth(atlas, previous, dx, dy) - rayDepth + layer;
    return mix(point, previous, clamp(after / (after - before), 0.0, 1.0));
  }
`

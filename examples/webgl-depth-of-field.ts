import { viewDepthGlsl, circleOfConfusionGlsl, depthOfFieldGlsl } from 'slop3.js/webgl/depth-of-field'

/** Set the s3FocusLens uniform to [radiusInPixels, 4, .8] for a close-up. */
export const aperture = [viewDepthGlsl, circleOfConfusionGlsl, depthOfFieldGlsl, /* glsl */ `
  vec3 macroLens(highp sampler2D image, highp sampler2D depth, vec2 uv, vec2 planes,
                 float focus, float jitter) {
    vec2 viewport = vec2(textureSize(image, 0));
    return s3DepthOfField(image, depth, uv, viewport, planes, focus, 0., jitter).rgb;
  }
`]

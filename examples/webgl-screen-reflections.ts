import { screenReflectionsGlsl } from 'slop3.js/webgl/screen-reflections'

/** Set the s3ReflectionMatrix uniform to project current view positions into the source frame. */
export const tracing = [screenReflectionsGlsl, /* glsl */ `
  vec4 streetMirror(highp sampler2D scene, vec3 p, float jitter) {
    vec3 up = vec3(0., 1., 0.);
    return s3TraceReflection(scene, p, up, 1., jitter);
  }
`]

import { solarEclipseGlsl } from 'slop3.js/webgl/solar-eclipse'

export const eclipse = [solarEclipseGlsl, /* glsl */ `
  vec3 eclipseSky(vec3 sky, vec3 ray, vec3 moon, float coverage) {
    return s3SolarEclipse(sky, dot(ray, moon), coverage, 1.);
  }
`]

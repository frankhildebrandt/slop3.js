import { weatherWrapGlsl, precipitationMotionGlsl, precipitationShapeGlsl } from 'slop3.js/webgl/weather-particles'

export const snow = [weatherWrapGlsl, precipitationMotionGlsl, precipitationShapeGlsl, /* glsl */ `
  vec3 snowPosition(vec3 seed, vec3 eye, float time) {
    vec2 wind = vec2(-.83, .25);
    float rate = s3FallRate(seed.x, 1., 0.);
    vec3 fall = s3Precipitation(rate, seed, wind * time, wind, time, 1., 2.);
    return s3WrapWeather(seed, vec3(16., 10., 16.), fall, eye);
  }
`]

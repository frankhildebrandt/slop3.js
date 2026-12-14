import { skyNoiseGlsl, rainImpactGlsl, filmDropsGlsl } from 'slop3.js/webgl/rain-impacts'

export const splashes = [skyNoiseGlsl, rainImpactGlsl, filmDropsGlsl, /* glsl */ `
  float puddleRain(vec2 p, float seconds, float rain) {
    float footprint = max(length(dFdx(p)), length(dFdy(p)));
    if (rain <= .025) return 0.;
    float drops = s3FilmDrops(p, footprint, 2.6, seconds, rain);
    return drops + .6 * s3RainImpact(p, footprint, seconds, rain);
  }
`]

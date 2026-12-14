import { markingsWgsl } from 'slop3.js/webgpu/face-markings'

export const ink = [markingsWgsl, /* wgsl */ `
  fn paintFace(base: vec3f, xy: vec2f, density: f32) -> vec3f {
    let crest = faceMarking(xy, 4);
    let cheeks = faceMarking(xy, 3) * smoothstep(.22, .41, abs(xy.x))
      * (1. - smoothstep(.65, .82, abs(xy.x))) * smoothstep(-.62, -.39, xy.y);
    let paint = mix(vec3f(.75, .016, .012), vec3f(1., .48, .06), crest);
    return mix(base, paint, max(crest, cheeks) * density);
  }
`]

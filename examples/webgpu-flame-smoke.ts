import { flameNoiseWgsl, flameWgsl, glowWgsl, plumeWgsl, sootWgsl } from 'slop3.js/webgpu/flame-smoke'

// Draw flame and glow in unit UVs, then place smoke billboards with plume.
export const fire = [flameNoiseWgsl, flameWgsl, glowWgsl, plumeWgsl, sootWgsl, /* wgsl */ `
  fn burning(uv: vec2f, seconds: f32, seed: f32) -> vec3f {
    let flame = torchFlame(uv, seconds, seed);
    let halo = torchGlow((uv - .5) * .4 + .5, seconds, seed);
    return flame.rgb * flame.a + halo.rgb * halo.a;
  }
`]

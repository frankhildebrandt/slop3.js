import { waterFresnelWgsl, waterGlintWgsl, glintTintWgsl } from 'slop3.js/webgpu/water-glint'

export const glints = [waterFresnelWgsl, waterGlintWgsl, glintTintWgsl, /* wgsl */ `
  fn sparkle(n: vec3f, view: vec3f, sun: vec3f, visible: f32) -> vec4f {
    let reflection = waterFresnel(saturate(abs(dot(n, view))), view.y);
    let halfRay = view + sun;
    if (dot(halfRay, halfRay) == 0.) { return vec4f(0., 0., 0., reflection); }
    let lobe = pow(max(dot(n, normalize(halfRay)), 0.), 150.);
    let specular = glintTint(sun.y) * waterGlint(lobe, sun.y, visible);
    return vec4f(specular, reflection);
  }
`]

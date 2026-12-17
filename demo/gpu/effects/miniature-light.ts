import type { Stage, Resize } from './stage.js'
import { lighting } from '../../../examples/webgpu-screen-light.js'
import { reconstruction } from '../../../examples/webgpu-bilateral-upsample.js'

/** Store paint in linear light for the bounce pass, leaving bright highlights intact. */
export const pigment = /* wgsl */ `
  fn pigment(c: vec3f) -> vec4f {
    let light = max(c,vec3f(0.));
    return vec4f(light*light,1.);
  }
`

const surfaces = /* wgsl */ `
  @group(0) @binding(1) var image: texture_2d<f32>;
  @group(0) @binding(2) var depth: texture_depth_2d;
`

/** Orthographic counterpart of clip() in paint.ts. Keep the two depth scales paired. */
const gather = [surfaces, ...lighting, /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let uv = pixel.xy / ceil(u.size * .5);
    let scale = vec3f(.4 * u.size.y / u.size.x, .4, -.038);
    let projection = mat4x4f(vec4f(scale.x,0.,0.,0.),vec4f(0.,scale.y,0.,0.),
      vec4f(0.,0.,scale.z,0.),vec4f(0.,0.,0.,1.));
    let inv = mat4x4f(vec4f(1./scale.x,0.,0.,0.),vec4f(0.,1./scale.y,0.,0.),
      vec4f(0.,0.,1./scale.z,0.),vec4f(0.,0.,0.,1.));
    let light = gather(uv, image, depth, inv, projection);
    return vec4f(light.rgb*.56,light.a);
  }
`].join('\n')

/** Filter high-contrast silhouettes along their tangent before recombining the half-size light. */
const resolve = [surfaces, ...reconstruction, /* wgsl */ `
  @group(0) @binding(3) var light: texture_2d<f32>;
  @group(0) @binding(4) var linear: sampler;

  fn luminance(uv: vec2f) -> f32 {
    return dot(textureSampleLevel(image,linear,uv,0.).rgb,vec3f(.22,.71,.07));
  }

  fn soften(uv: vec2f, center: vec3f) -> vec3f {
    let d = .66/u.size;
    let a = luminance(uv-d);
    let b = luminance(uv+vec2f(d.x,-d.y));
    let c = luminance(uv+vec2f(-d.x,d.y));
    let e = luminance(uv+d);
    let contrast = max(max(a,b),max(c,e))-min(min(a,b),min(c,e));
    if (contrast < .061) { return center; }
    let along = vec2f(a+b-c-e,b+e-a-c);
    let stepUv = .77*along / (u.size * max(length(along),.001));
    let soft = .5*(textureSampleLevel(image,linear,uv-stepUv,0.).rgb
      +textureSampleLevel(image,linear,uv+stepUv,0.).rgb);
    return mix(center,soft,.55*smoothstep(.061,.32,contrast));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let uv = pixel.xy/u.size;
    let base = textureLoad(image,vec2i(pixel.xy),0).rgb;
    let lit = restore(uv,image,light,depth);
    let color = sqrt(max(lit+soften(uv,base)-base,vec3f(0.)));
    let headroom = max(color-.86,vec3f(0.));
    return finish(color-headroom+headroom/(1.+headroom*4.),pixel.xy);
  }
`].join('\n')

/** Share the full-size image and depth with the half-size lighting and final resolve. */
export async function miniatureLight<R, T extends R, L>(stage: Stage<R, T, L>) {
  const [bounce, composite] = await Promise.all([stage.layer(gather, { color: 'rgba16float' }), stage.layer(resolve)])
  return (layers: L[]): Resize<T, L> => (width, height) => {
    const image = stage.target(width, height)
    const depth = stage.target(width, height, 'depth32float')
    const light = stage.target(Math.ceil(width / 2), Math.ceil(height / 2))
    const shade = bounce(image, depth)
    const present = composite(image, depth, light, stage.linear)
    return draw => {
      draw(image, layers, depth)
      draw(light, [shade])
      draw('screen', [present])
    }
  }
}

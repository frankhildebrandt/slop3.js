import { beams } from '../../../examples/webgpu-volumetric-light.js'
import { reflection } from '../../../examples/webgpu-screen-reflections.js'
import { lens } from '../../../examples/webgpu-depth-of-field.js'
import { perspective } from './perspective.js'
import { field } from './field.js'
import { paint, type Compose } from './stage.js'
import { street } from './district/street.js'

const alley = perspective + /* wgsl */ `
  fn alley() -> mat4x4f {
    let eye = vec3f(-.26 + u.look.x*.48 + sin(u.travel*4.)*.32,1.3+u.travel*.16,7.1-u.travel*7.);
    return basis(eye,vec3f(u.look.x,2.16+u.look.y,-18.));
  }
`

/** Orthographic shadow of a slatted canopy, shared by all camera positions. */
const canopy = /* wgsl */ `
  @fragment fn fragment(@builtin(position) p: vec4f) -> @builtin(frag_depth) f32 {
    let st = p.xy / 256.;
    let open = fract((st.x-st.y*.3)*11.) < .29 && abs(st.y-.36) < .28;
    return select(.001,1.,open && u.size.x > 0.);
  }
`

const finish = [alley, ...reflection, ...beams, ...lens, /* wgsl */ `
  @group(0) @binding(1) var scene: texture_2d<f32>;
  @group(0) @binding(2) var z: texture_depth_2d;
  @group(0) @binding(3) var linear: sampler;
  @group(0) @binding(4) var shadow: texture_depth_2d;

  fn drops(p: vec2f, rate: f32) -> f32 {
    let q = vec2f(p.x+p.y*.19, p.y+u.time*rate) * vec2f(86.,2.4) * rate;
    let cell = hash(floor(q));
    let d = abs(fract(q)-.5);
    return step(.68,cell) * (1.-smoothstep(.01,.146,d.x)) * (1.-smoothstep(0.,.28,d.y));
  }
  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let px = frag.xy;
    let uv = px / u.size;
    let view = viewPoint(uv,textureLoad(z,vec2i(px),0));
    let base = textureLoad(scene,vec2i(px),0);
    let cam = alley();
    let glossy = reflected(base.rgb,view,cam,projection(),unproject(),base.a*u.knobs.y,scene,z);
    let sharp = mix(base.rgb,glossy,u.knobs.y*1.24);
    let blurred = focus(uv,base.rgb,scene,z,linear,u.knobs.w);
    let slats = mat4x4f(vec4f(.05,0.,0.,0.), vec4f(0.,.05,0.,0.),
      vec4f(.0115,.008,.032,0.),vec4f(.6725,.57,.48,1.));
    let fog = scatter(view,cam,px,shadow,slats,u.knobs.z);
    var glow = vec3f(0.);
    for(var i=0;i<12;i++){
      let a=f32(i)*2.4;
      let offset = vec2f(cos(a),sin(a))*f32(i+1)/u.size;
      glow += max(textureSampleLevel(scene, linear, uv+offset, 0.).rgb-.47,vec3f(0.));
    }
    let q = screen(px);
    let rain = (drops(q,1.72) + drops(q,2.6)*.66) * u.knobs.x;
    let rgb = blurred + (sharp-base.rgb) + glow*.019 + fog*.41;
    return finish(film(rgb*.75) + rain*vec3f(.19,.21,.27),px);
  }
`].join('\n')

const compose: Compose = async stage => {
  const [build, illuminate, mask] = await Promise.all([
    stage.layer(alley + street, { color: 'rgba16float', depth: 'write' }),
    stage.layer(finish),
    stage.layer(canopy, { color: null, depth: 'write' }),
  ])
  const draw = build(stage.input(field(stage.device, 64, new Float32Array(64 * 64 * 4))))
  const lattice = mask()
  return (w, h) => {
    const image = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
    const shadow = stage.target(256, 256, 'depth32float')
    const post = illuminate(image, depth, stage.linear, shadow)
    let ready = false
    return (encoder, output) => {
      if (!ready) paint(encoder, null, [lattice], shadow)
      ready = true
      paint(encoder, image, [draw], depth)
      paint(encoder, output, [post])
    }
  }
}
export default compose

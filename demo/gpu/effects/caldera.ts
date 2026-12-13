import { paint, type Compose } from './stage.js'
import { perspective } from './perspective.js'
import { volcano } from './caldera/height.js'
import { rock } from './caldera/rock.js'
import { ash } from './caldera/ash.js'

const camera = perspective + /* wgsl */ `
  fn craterCamera() -> mat4x4f {
    let x = (u.travel-.5)*126. + u.look.x*24.;
    let eye = vec3f(x,72.+u.travel*23.+u.look.y*11.,189.-u.travel*55.);
    return basis(eye,vec3f(0.,64.,-36.));
  }
  fn mountainClip(p: vec3f) -> vec4f {
    let v = worldToView(craterCamera()) * vec4f(p, 1.);
    return projection() * vec4f(v.xyz * .1,1.);
  }
  fn lightDir() -> vec3f {
    let a = mix(-1.09,1.12,u.knobs.x);
    return normalize(vec3f(sin(a),.06+.22*sin(u.knobs.x*3.14),-cos(a)));
  }
  fn noise(q: vec2f) -> f32 {
    let g = floor(q);
    let t = smoothstep(vec2f(0.),vec2f(1.),fract(q));
    return mix(mix(hash(g),hash(g+vec2f(1.,0.)),t.x),
      mix(hash(g+vec2f(0.,1.)),hash(g+1.),t.x),t.y);
  }
  fn fbm(q: vec2f) -> f32 {
    var x = q;
    var n = 0.;
    var weight = .51;
    for(var i=0;i<5;i++){
      n += noise(x)*weight;
      x = mat2x2f(1.7,1.2,-1.2,1.7) * x;
      weight *= .49;
    }
    return n;
  }
`

const horizon = /* wgsl */ `
  @fragment fn fragment(@builtin(position) px: vec4f) -> Surface {
    let rd = normalize((craterCamera()*vec4f(viewRay(px.xy/u.size),0.)).xyz);
    let p = vec2f(atan2(rd.x,-rd.z),rd.y);
    let glow = length(rd - lightDir());
    let storm = fbm(p*vec2f(3.,8.)+vec2f(u.time*.032,0.));
    let haze = mix(vec3f(1.66,.28,.058),vec3f(.042,.007,.096),smoothstep(-.04,.4,p.y));
    var sky = mix(haze,vec3f(.055,.027,.086),smoothstep(.31,.72,storm)*.92);
    sky += vec3f(1.,.54,.19) * (.042 / (.023+glow*glow) + (1.-smoothstep(.073,.075,glow))*4.);
    for(var i=0;i<4;i++){
      let t = f32(i);
      let q = p.x*6. + t*13.;
      let ridge = fbm(vec2f(q,t)) * .29 - .05 - t*.046;
      let shade = mix(vec3f(.42,.069,.119), vec3f(.025,.008,.068),t/3.);
      sky = mix(sky,shade,1.-smoothstep(ridge-.003,ridge,p.y));
    }
    return Surface(vec4f(sky,1.),1.);
  }
`

const smoke = /* wgsl */ `
  @group(0) @binding(1) var scene: texture_2d<f32>;
  @fragment fn fragment(@builtin(position) px: vec4f) -> @location(0) vec4f {
    let clip = mountainClip(vec3f(0.,107.,-36.));
    let uv = screen(px.xy) - clip.xy / clip.w * vec2f(u.size.x / u.size.y,1.) * .5;
    let x = uv.x - .52*uv.y - .04*sin(uv.y*21.-u.time*.44);
    let n = fbm(vec2f(x,uv.y - u.time*.068)*vec2f(15.,9.));
    let body = fbm(vec2f(x+.092*n,uv.y-u.time*.079)*17.+vec2f(n*1.8,-n*.75));
    let width = .086 + uv.y*.57;
    let cloud = smoothstep(.41,.92,n*.67+body*.76+.32 - abs(x)*.36/max(.01,width)) *
      smoothstep(-.025,.05,uv.y);
    let fire = vec3f(3.9,.49,.024) * exp(-length(vec2f(uv.x,uv.y*.76))*15.) * u.knobs.z;
    let dark = vec3f(.053,.024,.064) * (.25 + n + body) + vec3f(.51,.15,.06) * pow(body, 4.);
    let sky = textureLoad(scene,vec2i(px.xy),0).rgb;
    let color = mix(sky,dark,cloud*.96) + fire * (.15 + n*cloud);
    return finish(film(color), px.xy);
  }
`

const compose: Compose = async stage => {
  const base = { color: 'rgba16float', depth: 'write' } as const
  const [sky, ground, sparks, veil] = await Promise.all([
    stage.layer(camera + horizon, base),
    stage.layer(camera + rock, { ...base, mesh: { vertices: 256 * 256 * 6, instances: 1 } }),
    stage.layer(camera + ash, { ...base, blend: 'add', depth: 'read', mesh: { vertices: 6, instances: 1600 } }),
    stage.layer(camera + smoke),
  ])
  const layers = [sky(), ground(stage.input(volcano(stage.device)), stage.linear), sparks()]
  return (w, h) => {
    const color = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
    const finish = veil(color)
    return (encoder, output) => {
      paint(encoder, color, layers, depth)
      paint(encoder, output, [finish])
    }
  }
}
export default compose

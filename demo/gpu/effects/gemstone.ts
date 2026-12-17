import type { Model, XYZ } from './model.js'

/** Stagger the facets around a polished table and taper the pavilion to a single point. */
export function brilliant(m: Model, radius: number, height: number, color: number) {
  function ring(i: number, scale: number, top: number): XYZ {
    const a = Math.PI*i/6
    return [radius*scale*Math.cos(a),radius*scale*Math.sin(a),top*height]
  }
  for (let i = 0; i < 12; i++) {
    const a = ring(i, 1, -.19), b = ring(i+1, 1, -.19)
    const c = ring(i+.5, .782, .54), d = ring(i+1.5, .782, .54)
    const e = ring(i, .403, .96), f = ring(i+1, .403, .96)
    m.face([0,0,-1.34*height], b, a, color)
    m.face(a,b,c,color)
    m.face(b,d,c,color)
    m.face(c,d,f,color)
    m.face(c,f,e,color)
    m.face(e,f,[0,0,height],color)
  }
}

/** Internal color bands shift with the view, while the cut keeps a sharp outer edge. */
export const cut = /* wgsl */ `
  fn gemstone(v: Surface, light: f32) -> vec3f {
    let n = normalize(v.normal);
    let r = reflect(vec3f(0.,0.,-1.),n);
    let p = v.local.xyz;
    let base = rgb(v.local.w);
    let refracted = refract(vec3f(0.,0.,-1.),n,.639);
    let fold = sin(dot(p+refracted,vec3f(15.,7.,6.))+.476*u.time);
    let bevel = smoothstep(.56,.611,fold)+.61*step(.24,fold);
    let glint = pow(saturate(dot(r,normalize(vec3f(-.52,.68,.44)))),21.);
    let plane = .5+.5*dot(r,vec3f(.56,.74,.12));
    let frost = smoothstep(.26,.64,abs(r.y))*.44;
    let shard = base*(.116+.57*plane+.271*bevel);
    let fire = vec3f(.737,.823,1.)*(glint+.5*edge(n)+.172*bevel+.629*frost);
    let heart = (.536+light)*exp(-4.3*length(p.xy));
    return shard+fire+base*light*.349+heart*vec3f(.701,.911,.827);
  }
`

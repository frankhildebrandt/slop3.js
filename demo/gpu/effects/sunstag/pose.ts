import { Quadruped } from 'slop3.js/animation/quadruped'
import type { Inputs } from '../stage.js'

/** Animate the stag with twelve floats. The mesh stays on the device. */
export function motion<R>(stage: Inputs<R>) {
  const pose = new Quadruped()
  const data = new Float32Array(12), rig = stage.buffer(data.byteLength)
  stage.prepare = (values, time) => {
    const stride = 4.5 * time + 6.283 * values[3]
    pose.sample(stride, 2 * values[8])
    data.set(pose.upper)
    data.set(pose.lower, 4)
    data[8] = pose.pitch
    data[9] = pose.lift
    rig.write(data)
  }
  return rig.view
}

export const animate = /* wgsl */ `
  struct Pose { upper: vec4f, lower: vec4f, back: vec4f }
  @group(0) @binding(2) var<uniform> rig: Pose;
  struct Surface {
    @builtin(position) clip: vec4f,
    @location(0) point: vec3f,
    @location(1) local: vec3f,
    @location(2) @interpolate(flat) paint: u32,
  }

  fn swing(p: vec2f, pivot: vec2f, radians: f32) -> vec2f {
    let v = p - pivot;
    return pivot + v * cos(radians) + vec2f(-v.y,v.x) * sin(radians);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(i);
    let joint = u32(v.w) / 8u;
    var q = v.xy;
    if (joint == 9u) {
      q = vec2f(.85,2.08) + (q-vec2f(.85,2.08)) * vec2f(.61+.64*u.knobs.y,.65+.51*u.knobs.y);
    } else if (joint != 0u) {
      let leg = (joint-1u)%4u;
      let fore = leg%2u == 0u;
      let knee = vec2f(select(-.737,.413,fore), .539);
      if (joint > 4u) { q = swing(q,knee,rig.lower[leg]); }
      q = swing(q,vec2f(select(-.59,.455,fore),1.148),rig.upper[leg]);
    }
    q = swing(q, vec2f(0.,1.16), rig.back.x);
    let yaw = .37 + u.look.x*.46 + .125*sin(.58*u.time+u.travel*3.);
    let xz = swing(vec2f(q.x,v.z),vec2f(0.),yaw);
    let p = vec3f(xz.x, q.y+rig.back.y, xz.y);
    let size = min(.249,.326*u.size.x/u.size.y);
    let xy = vec2f((p.x-.087)*size, (p.y + (.076+u.look.y*.085)*p.z)*size-.37);
    return Surface(vec4f(2.*xy*vec2f(u.size.y/u.size.x,1.),.5-.26*p.z,1.),p,v.xyz,u32(v.w)%8u);
  }

  @fragment fn fragment(s: Surface) -> @location(0) vec4f {
    let normal = normalize(cross(dpdx(s.point),dpdy(s.point)));
    let n = normal * select(-1.,1.,normal.z>0.);
    let sun = normalize(vec3f(-.42,.68,-.59));
    let diffuse = max(0.,dot(n,sun));
    let rim = pow(1.-abs(n.z),2.5);
    let coat = vec3f(.72,.259,.078);
    let light = vec3f(.975,.60,.21);
    let night = vec3f(.147,.062,.163);
    let front = max(0., dot(n,normalize(vec3f(.73,.57,.15))));
    let f = s.local;
    let spots = vec2f(f.x*12.,f.y*15.) + vec2f(.4*floor(f.y*15.),0.);
    let dapple = 1.-smoothstep(.07,.26,length(fract(spots)-.5));
    var base = coat + vec3f(.26,.26,.14)*smoothstep(1.15,1.55,f.y);
    if (f.x < .48 && f.y > 1.19 && f.y < 1.445 && f.x > -.714) {
      base += vec3f(.57,.52,.2) * dapple;
    }
    if (s.paint==1u) { base = vec3f(1.48,1.2,.87); }
    if (s.paint==2u) { base = vec3f(.026,.008,.047); }
    var c = mix(night*.37,base,.187+.49*front+.32*max(0.,n.y));
    c = mix(c*.62+night*.68,c,smoothstep(-.24,.17,f.z));
    c += (1.08*diffuse + .72*rim) * light;
    if (s.paint==3u) {
      c = vec3f(.608,.166,.035) + (.54 + .47*front + .32*n.y + .76*rim + .23*sign(f.z)) * vec3f(.83,.652,.32);
      c += .48*smoothstep(2.68,2.98,f.y);
    }
    if (s.paint==4u) { c = mix(vec3f(.077,.012,.037),vec3f(1.,.97,.48),smoothstep(.25,.58,n.y)); }
    return finish(c,s.clip.xy);
  }
`

import { ferryman } from './ferryman.js'
import { lake } from './lake.js'

export const passage = /* wgsl */ `
  @group(0) @binding(1) var<uniform> oar: vec4f;

  ${lake}
  ${ferryman}

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let p = screen(frag.xy);
    let t = u.time;
    let scale = min(1.,.967*u.size.x/u.size.y);
    let waterline = -.067;
    let water = p.y < waterline;
    let moon = vec2f(-.204*scale+.04*u.look.x,.151+.116*u.knobs.y);
    let scaleY = 1./(.33+abs(p.y-waterline));
    let q = vec2f(p.x*8.,scaleY*46.);
    let wave = skyNoise(q+vec2f(t*.36,-t*3.1));
    let chop = skyNoise(q*2.63+vec2f(-.86*t,-1.6*t));
    let ripple = wave+.56*chop-.78;
    let offset = ripple*(.019+.123*u.knobs.z);
    let reflected = vec2f(p.x+offset,2.*waterline-p.y+offset*.58);
    var c = moonlight(select(p,reflected,water),moon);
    if (water) {
      let d = abs(p.x-moon.x+.67*offset);
      let glint = exp(-d*7.) * smoothstep(.59,.85,wave+.41*chop);
      c = mix(c*vec3f(.265,.476,.554),night,.09+.58*abs(p.y));
      c += jade*(.071*chop+.363*glint+.09*smoothstep(.72,.84,wave));
    }
    let flot = flotilla(p,t);
    let boat = vec2f(p.x-.04*scale-.016*sin(.5*t),p.y+.191-.016*u.look.y)/scale;
    let mirror = boat.y < -.006;
    let local = select(boat,vec2f(boat.x+offset*.67,-.012-boat.y+.417*offset),mirror);
    let far = c + flot * step(-.197,p.y);
    if (abs(local.x)<.51 && local.y<.43) {
      let reflection = select(1.,.39*smoothstep(.0,.16,.13+offset-.13*local.y),mirror);
      let craft = skiff(bob(local),far);
      c = select(craft,mix(far,craft,reflection),mirror);
    } else { c = far; }
    c = blade(bob(boat),1.,c);
    c += flot * (1.-step(-.197,p.y));
    return finish(c,frag.xy);
  }
`

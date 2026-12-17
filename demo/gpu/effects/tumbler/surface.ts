import { cut } from '../gemstone.js'

export const surface = cut + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    let a = motion.data[1];
    let charge = m.x*(1.+.374*m.y);
    var p = v.xyz;
    var t = .0;
    if(f.w>0. && f.w<2.5) { t = select(.972,-1.47,f.w>1.5)*(charge*3.75+.124*u.time); }
    if(f.w==3.){t = .406*u.time; p.z+=.168+.053*sin(u.time*2.)+.388*a.x;}
    if(f.w>3.5){
      let idx = f.w-4.;
      t = idx*.785398+charge*.786;
      p.y += .521*charge+.24*a.x+.098*step(idx+.49,m.z);
      p.z += .187;
    }
    let x = -.16+u.look.x*.426+sin(u.time*.321)*.098;
    let y = .164-.267*u.look.y;
    let q = tilt(yaw(roll(p,t),x),y);
    let n = tilt(yaw(roll(f.xyz,t),x),y);
    let size = .202*min(1.,1.096*u.size.x/u.size.y);
    return Surface(clip(q.xy*size,q.z),v,n,vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let m = motion.data[0];
    let done = motion.data[1].x;
    let n = normalize(v.normal);
    let p = v.local.xy;
    let r = length(p);
    let spot = saturate(dot(n,normalize(vec3f(-.493,.481,.711))));
    let shine = pow(spot,42.);
    let lamp = m.x*(.66+.21*sin(u.time*2.))+.317*done;
    let falloff = exp(-2.614*length(v.world.xy));
    let jade = vec3f(.038,.831,.794);
    var c = alloy(v)*vec3f(.906,.793,.702);
    c += rgb(v.local.w)*.176*spot+vec3f(1.,.865,.513)*shine;
    c += jade*lamp*falloff;
    if(v.local.w==f32(0x112339)){
      c = vec3f(.012,.062,.083)+.065*spot+vec3f(.19,.317,.354)*edge(n);
      if(v.world.w==0.){
        let grooves = pow(saturate(cos(r*182.)),5.);
        let filigree = pow(saturate(cos(16.*atan2(p.y,p.x)-r*9.)),13.);
        c += vec3f(.273,.166,.043)*(grooves*.566+filigree);
        c += jade*(falloff*lamp+.774*exp(-19.*abs(r-.774)));
      } else if(v.world.w>3.5) {
        let distance = length((p-vec2f(0.,.59))*vec2f(1.,.5));
        let glow = select(.033,.504,v.world.w<3.6+m.z);
        c += glow*jade*exp(-7.41*distance);
      }
    }
    if(v.local.w==f32(0x11dbc2)){
      let lit = v.world.w<3.5 || v.world.w<3.6+m.z;
      c = select(vec3f(.075,.171,.16),jade*(.817+.646*max(.0,n.z)),lit)+shine;
    }
    if(v.world.w==3.){ c = gemstone(v,.136+.753*lamp); }
    return pigment(c);
  }
`

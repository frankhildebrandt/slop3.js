export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w>12.){
      let a = .574*u.time+u.travel*2.23;
      let b = .359*sin(u.time)+.35;
      p = roll(tilt(yaw(p,a),b),-.45);
      p.y += .156*sin(u.time*1.478);
      n = roll(tilt(yaw(n,a),b),-.45);
    } else if (f.w>.5) {
      let h = .742 + m.x*.436 + .124*sin(u.time+f.w);
      p.y = (p.y+1.54)*h-1.54;
      p.x *= .827+.384*m.x;
    }
    let q = yaw(p,.157*u.look.x+.065*sin(u.time*.321));
    let size = .229*min(1.,.876*u.size.x/u.size.y);
    return Surface(clip(q.xy*size,q.z),v,n,vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let flash = pow(saturate(dot(n,normalize(vec3f(.51,.68,.39)))),22.);
    var c = rgb(v.local.w)*(.386+.557*saturate(n.y+.117)+.523*edge(n));
    if(v.world.w>0.){
      c += vec3f(.247,.115,.374)*saturate(.7+v.world.y);
      c += .833*flash + .136*pow(.5+.5*cos(31.*v.world.y+10.*v.world.x+u.time),6.);
    }
    if(v.world.w>12.){ c+=vec3f(.246,.323,.431); }
    return finish(c,v.clip.xy);
  }
`

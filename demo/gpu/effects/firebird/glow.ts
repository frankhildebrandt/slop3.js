export const glow = /* wgsl */ `
  @group(0) @binding(2) var motes: texture_2d<f32>;
  struct Spark {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) fire: vec2f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Spark {
    let v = corner(i);
    let slot = u32(v.w);
    let side = textureDimensions(motes,0).x;
    let p = textureLoad(motes,vec2i(vec2u(slot%side,slot/side)),0);
    let flicker = .5+.5*sin(u.time*4.+45.*v.z);
    let tint = abs(p.w);
    let w = (.005+.017*u.knobs.z)*(.55+tint*tint);
    let gust = p.w*(.114+.116*sin(5.4*p.y+u.time+v.z));
    let show = select(0.,1.,fract(v.z*17.)<.116+.884*u.knobs.y);
    let point = vec2f(p.x+gust,p.y)+v.xy*w*vec2f(.71,1.);
    let light = show * (.47+.51*flicker)*smoothstep(.01,.66,p.z)*(1.-smoothstep(3.28,3.91,p.z));
    let clip = vec4f(2.*point*vec2f(u.size.y/u.size.x,1.),.5-.38*p.w,1.);
    return Spark(clip,v.xy,vec2f(light,tint));
  }

  @fragment fn fragment(s: Spark) -> @location(0) vec4f {
    let d = length(s.uv);
    let halo = .53*exp(-d*4.);
    let core = 1.-smoothstep(.044,.16,d);
    let flare = exp(-30.*min(abs(s.uv.x),abs(s.uv.y)))*(1.-smoothstep(.0,.84,d));
    let color = mix(vec3f(1.,.271,.071),vec3f(1.,.914,.349),s.fire.y);
    return vec4f(color,s.fire.x*(halo+core+.609*u.knobs.z*flare));
  }
`

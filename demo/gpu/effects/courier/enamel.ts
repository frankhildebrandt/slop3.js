export const enamel = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let local = corner(2u*i);
    let face = corner(2u*i+1u);
    let bank = (u.knobs.x-.56)*1.48+.142+.042*sin(u.time*1.72)+u.look.y*.24;
    let angle = -.863+.46*(u.knobs.x-.5)+.27*u.look.x+.14*sin(u.time*.6);
    let pitch = .545+.056*cos(u.time*1.3);
    var p = local.xyz;
    var n = face.xyz;
    if (face.w==1.) {
      p = roll(p,u.time*23.+.99);
      n = roll(n,u.time*23.+.99);
    }
    if (face.w==2.) {
      p.y += max(-p.z-.49,0.)*.092*sin(8.*p.z+u.time*7.);
    }
    let pos = roll(tilt(yaw(p,angle),pitch),bank);
    let normal = roll(tilt(yaw(n,angle),pitch),bank);
    let scale = min(.199-.028*smoothstep(.271,.839,abs(bank)),.182*u.size.x/u.size.y);
    let xy = pos.xy*scale+vec2f(.0,.012+.016*sin(1.09*u.time)+.031*(u.travel-.5));
    return Surface(clip(xy,pos.z),local,normal,vec4f(pos,face.w));
  }

  @fragment fn fragment(s: Surface) -> @location(0) vec4f {
    let n = normalize(s.normal);
    let p = s.local.xyz;
    let base = rgb(s.local.w);
    let sun = normalize(vec3f(-.65,.8,.35));
    let light = dot(n,sun);
    let shine = max(0.,dot(n,normalize(sun+vec3f(0.,0.,1.))));
    let shadow = 1.-.22*smoothstep(.14,.31,p.y)*(1.-smoothstep(.41,.6,p.y))*(1.-smoothstep(.0,.42,-p.z));
    let ribs = abs(fract(4.79*p.x)-.5);
    let wing = smoothstep(.421,.641,abs(p.x))*step(-.34,p.z);
    let spar = (1.-smoothstep(.007,.03,ribs))*wing*.086;
    let fabric = .044*(hash(floor(p.xz*534.))-.5);
    let livery = base*(vec3f(.81,.571,.49)+max(light,0.)*vec3f(.55,.735,.67))*(1.-spar+fabric);
    let sky = vec3f(.23,.276,.43)*saturate(-light)*(.5+.5*n.y);
    let rim = vec3f(1.,.82,.55)*edge(n)*(.18+.36*saturate(n.y));
    let bounced = .21*vec3f(.88,.34,.17)*max(0.,-n.y);
    let spec = vec3f(1.,.92,.78)*(.38*pow(shine,27.)+.36*pow(shine,164.));
    return finish(shadow*livery+sky+rim+spec+bounced+vec3f(.035,.011,.046),s.clip.xy);
  }
`

export const leap = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let p = corner(2u*i);
    let face = corner(2u*i+1u);
    let k = u.knobs.x;
    let power = sin(.18+2.48*k);
    let pitch = .95-.742*k+.071*sin(1.53*u.time);
    let spin = -.259+.18*u.look.x;
    let tail = smoothstep(.61,2.13,-p.x);
    var q = p.xyz;
    q.y += tail*(.215*sin(2.28*u.time+q.x*1.35)-.066);
    if (face.w==2.) { q.y += (.31+.18*sin(2.16*u.time))*max(.0,abs(q.z)-.39); }
    let pos = roll(tilt(yaw(q,spin),.139+.146*k+.096*u.look.y),pitch);
    let normal = roll(tilt(yaw(face.xyz,spin),.139+.146*k+.096*u.look.y),pitch);
    let scale = .192*min(1.,.983*u.size.x/u.size.y);
    let center = vec2f(.008+.19*(k-.5),-.253+power*.314+.042*sin(1.52*u.time)+.048*u.past.w);
    let point = pos.xy*scale+center;
    return Surface(clip(point,pos.z),p,normal,vec4f(pos,face.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = v.local.xyz;
    let n = normalize(v.normal);
    let light = normalize(vec3f(-.565,.723,-.4));
    let key = max(dot(n,light),0.);
    let sky = max(0.,n.y);
    var c = rgb(v.local.w);
    if (c.r>.75 && v.world.w<.5) {
      let pleat = sin((p.z+.12*p.x*p.z)*84.);
      c *= .83+.17*smoothstep(-1.,.55,pleat);
    }
    let spots = hash(floor(p.xy*79.));
    let throat = smoothstep(.22,.635,p.x);
    c = mix(c,vec3f(.877,.935,.889),.55*step(.89,spots)*throat*smoothstep(.22,.37,p.y));
    let rim = vec3f(1.,.571,.33)*pow(key,1.6);
    let shine = max(.0,dot(n,normalize(vec3f(-.34,.723,.41))));
    let salt = pow(shine,29.)*vec3f(1.09,.821,.662);
    let water = vec3f(.141,.42,.586)*max(0.,-n.y);
    let skin = c*(vec3f(.46,.59,.765)+sky*.42+key*.57);
    let shadow = .57+.43*smoothstep(-.33,-.129,screen(v.clip.xy).y);
    return finish((skin+rim+salt+.43*water+.23*edge(n)*vec3f(.23,.91,1.))*shadow,v.clip.xy);
  }
`

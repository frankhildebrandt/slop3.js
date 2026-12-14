export const peak = /* wgsl */ `
  struct Ridge {
    @builtin(position) clip: vec4f,
    @location(0) p: vec3f,
    @location(1) snow: f32,
    @location(2) mirror: f32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Ridge {
    let rock = corner(i);
    let a = -.36 + (u.knobs.w-.5)*3.7 + .17*sin(u.time*.32) + .22*u.look.x;
    let x = dot(rock.xz,vec2f(cos(a),sin(a)));
    let z = dot(rock.xz,vec2f(-sin(a),cos(a)));
    let y = rock.y*(.48+.86*u.knobs.x);
    let side = 1.-2.*f32(id);
    let sea = -.243 - .129*z;
    let pos = vec2f(.041 + .77*x, sea + side*.80*y);
    let d = .29+.43*f32(id)-.17*z;
    return Ridge(vec4f(pos*vec2f(2.*u.size.y/u.size.x,2.),d,1.),vec3f(x,rock.y,z),rock.a,f32(id));
  }

  @fragment fn fragment(r: Ridge) -> @location(0) vec4f {
    let p = r.p;
    let normal = normalize(cross(dpdy(p),dpdx(p)));
    let slope = normalize(vec3f(p.x,.105/(p.y+.26),p.z));
    let n = mix(slope,select(-normal,normal,normal.y>0.),.39);
    let light = smoothstep(-.72,.71,dot(n,vec3f(.86,.21,-.36)));
    let stone = skyNoise(p.xz*119.);
    let veins = skyCloud(vec2f(atan2(p.x,p.z)*29.,length(p.xz)*8.),0.);
    let height = p.y + .126*r.snow + .127*(veins-.5);
    let snow = smoothstep(.48,.53,height+u.knobs.y*.34);
    var color = mix(vec3f(.109,.143,.284),vec3f(.58,.308,.369),light*light);
    let ice = mix(vec3f(.401,.537,.832),vec3f(1.25,1.009,.813),light);
    color = mix(color,ice,snow)*(.77+.36*veins+.12*stone);
    color += .34*vec3f(1.,.623,.54)*smoothstep(.05,.45,p.x)*smoothstep(.09,.38,p.y);
    let trees = (.018+.064*skyCloud(p.xz*6.,0.)+.018*stone)*(.67+.32*p.z);
    color = mix(color,vec3f(.035,.156,.184)+.135*(stone+light),1.-smoothstep(trees,trees+.009,p.y));
    color += vec3f(.769,.633,.765)*.37*exp(-32.*abs(p.y-.086))*(1.-stone*.25);
    color += vec3f(.81,.561,.422)*(.38*exp(-6.*(p.z+1.)) + .48*exp(-290.*p.y));
    if (r.mirror>.5) {
      let q = screen(r.clip.xy);
      let wave = skyNoise(vec2f(q.x*16.,q.y*245.+u.time*1.37));
      color = mix(color*.78,vec3f(.186,.278,.459),.23+.71*wave);
      color += vec3f(.66,.449,.491)*smoothstep(.69,.87,wave);
    }
    return finish(color,r.clip.xy);
  }
`

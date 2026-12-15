export const coat = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Surface {
    let p = corner(2u*i);
    let face = corner(2u*i+1u);
    let wind = u.knobs.x-.5;
    let bend = select(.0,wind*.417+.038*sin(u.time*1.22),face.w==2.);
    let angle = -.32+u.look.x*.49+.19*sin(u.time*1.14)+.41*wind;
    let head = .027*sin(u.time*3.9)*smoothstep(-.85,.89,p.y);
    let pivot = vec3f(.54,-.411,.248);
    let model = roll(p.xyz-pivot,bend)+pivot;
    var pos = tilt(yaw(model+vec3f(0.,head,0.),angle),.098);
    let n = tilt(yaw(roll(face.xyz,bend),angle),.098);
    let scale = .235*min(1.,1.3*u.size.x/u.size.y);
    let reflected = id == 1u;
    if (reflected) {
      pos.y = -2.45-pos.y;
      pos.x += .017*sin(pos.y*91.+u.time*3.)+.012*sin(pos.y*153.);
    }
    let xy = pos.xy*scale+vec2f(.015,-.006);
    return Surface(clip(xy,pos.z-select(0.,3.,reflected)),p,n,vec4f(pos,f32(id)));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let sun = normalize(vec3f(-.51,.73,.47));
    let rim = max(0.,dot(n,normalize(vec3f(.76,.31,-.5))));
    let color = rgb(v.local.w);
    let light = max(0.,dot(n,sun));
    let glint = max(0.,dot(n,normalize(sun+vec3f(0.,0.,1.))));
    let underside = select(1.,.75,p.y>.819 && n.z<0.);
    var c = color*(vec3f(.773,.55,.49)+light*vec3f(.645,.718,.61))*underside;
    c += .49*vec3f(.56,.897,1.14)*rim*rim+.38*vec3f(1.,.753,.438)*edge(n);
    c += pow(glint,54.)*select(.18,.82,p.y>.83 || p.y<-.8);
    if (p.y>.81) {
      let r = length(p.xz-vec2f(.097,-.15));
      let wet = fract(vec2f(atan2(p.z+.15,p.x-.097)*7.8,r*6.-u.time*.83))-.5;
      c += .37*(1.-smoothstep(.023,.112,length(wet)))*smoothstep(.38,1.12,r);
    }
    if (v.world.w>.5) {
      let uv = screen(v.clip.xy);
      let water = vec3f(.031,.124,.164)+.049*sin(uv.y*316.+u.time);
      c = mix(water,c,(.29+.2*u.knobs.w)*smoothstep(-.55,-.27,uv.y));
    }
    return finish(c,v.clip.xy);
  }
`

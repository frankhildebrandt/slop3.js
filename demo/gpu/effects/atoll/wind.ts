export const wind = /* wgsl */ `
  struct Leaf {
    @builtin(position) clip: vec4f,
    @location(0) color: vec3f,
    @location(1) bark: vec2f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Leaf {
    let root = instance(id*2u);
    let axes = instance(id*2u+1u);
    let v = corner(i);
    let frond = max(0.,v.w);
    let height = axes.x*smoothstep(.0,.32,u.knobs.z+axes.x*.88-.16);
    let sway = sin(u.time*1.91+root.x*12.+v.z*1.2);
    let extendBy = axes.y*(.68+.54*u.knobs.w);
    let bend = v.y*axes.z*(.1+u.knobs.x*1.47)*(.63+.52*v.y);
    let gap = min(1.,.68*u.size.x/u.size.y)*(.82+.34*u.knobs.y);
    let x = (root.x+bend)*gap+(v.x*extendBy+axes.y*sway*.036*frond)*sqrt(gap);
    let y = root.y+height*(v.y+frond*(.022*sway+.078*(u.knobs.w-.5)))-.016*(1.-v.y);
    let p = vec2f(x,y)+u.look*.014*height;
    let z = .68-root.z*.53-v.z*axes.y*.44;
    let rim = saturate(-sign(root.x)*v.x+.24*v.z);
    let gleam = .7*rim+.18*frond+.19*abs(v.z);
    let leaf = mix(vec3f(.038,.066,.157),vec3f(.025,.39,.362),gleam);
    let bark = mix(vec3f(.074,.061,.156),vec3f(.75,.294,.154),saturate(-sign(root.x)*v.x*13.));
    let rgb = select(bark,leaf,v.w>0. || v.y>.79);
    return Leaf(vec4f(p*vec2f(2.*u.size.y/u.size.x,2.),z,1.),rgb*root.w,vec2f(v.y,v.w));
  }

  @fragment fn fragment(f: Leaf) -> @location(0) vec4f {
    let bark = select(1.,.7+.24*sin(f.bark.x*149.),f.bark.y<0.);
    let root = 1.-smoothstep(.0,.093,f.bark.x);
    return finish(mix(f.color*bark,vec3f(.028,.051,.124),root),f.clip.xy);
  }
`

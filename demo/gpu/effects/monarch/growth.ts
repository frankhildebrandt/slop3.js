export const growth = /* wgsl */ `
  struct Stem {
    p: vec2f,
    distance: f32,
    size: f32,
    color: vec3f,
    seed: f32,
  }

  fn shoot(id: u32, uv: vec2f) -> Stem {
    let root = instance(id*2u);
    let style = instance(id*2u+1u);
    let depth = root.z/12.;
    let size = .32 + .68*depth;
    let x = root.x*.048+u.look.x*.053*depth;
    let turf = -.101-depth*.521+.046*sin(7.1*x+5.*depth)+.03*cos(11.*x-3.*depth);
    let packed = smoothstep(.72,1.,depth);
    let height = size*(.125+.421*u.knobs.y)*root.w+.05*packed;
    let wind = sin(6.*x-2.42*u.time+depth*8.+u.travel*2.);
    let bend = u.knobs.x*(wind+.62)+.67*cos(style.x);
    let arc = bend*uv.y*uv.y;
    let p = vec2f(x+height*arc*.43+uv.x*style.y*(.319+.36*packed)*size,
      turf+root.y+height*(uv.y-abs(arc)*.083));
    let lo = mix(vec3f(.012,.078,.109),vec3f(.207,.146,.068),u.knobs.w);
    let hi = mix(vec3f(.32,.86,.251),vec3f(1.14,.535,.08),u.knobs.w);
    let tone = .29*style.z+.15*style.w+.51*uv.y;
    let color = mix(lo,hi,tone*tone)+vec3f(.36,.286,.117)*(1.-depth);
    return Stem(p,.75-depth*.59,size,color,style.w);
  }

  fn projected(p: vec2f, z: f32) -> vec4f {
    return vec4f(p*vec2f(2.*u.size.y/u.size.x,2.),z,1.);
  }
`

export const blades = /* wgsl */ `
  struct Blade {
    @builtin(position) clip: vec4f,
    @location(0) color: vec3f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Blade {
    let s = shoot(id,corner(i).xy);
    return Blade(projected(s.p,s.distance),s.color);
  }

  @fragment fn fragment(b: Blade) -> @location(0) vec4f {
    return finish(b.color*(1.-.48*smoothstep(.852,1.,b.clip.y/u.size.y)),b.clip.xy);
  }
`

export const flowers = /* wgsl */ `
  struct Bloom {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) seed: f32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Bloom {
    let s = shoot(id*14u,vec2f(0.,1.));
    let j = array<u32,6>(0u,1u,2u,1u,3u,2u)[i];
    let uv = vec2f(f32(j&1u),f32(j>>1u))*2.-1.;
    let p = s.p+uv*vec2f(1.,.67+.28*sin(s.seed*20.))*s.size*(.014+.031*s.seed);
    return Bloom(projected(p,s.distance-.001),uv,s.seed);
  }

  @fragment fn fragment(f: Bloom) -> @location(0) vec4f {
    let p = f.uv;
    let r = length(p);
    let a = atan2(p.y,p.x)+f.seed*31.;
    let white = f.seed<.758;
    let vein = abs(cos(a*select(2.5,5.,white)));
    let radius = .65+.29*vein;
    if (r>radius || (white && r>.33 && vein<.25)) { discard; }
    let poppy = mix(vec3f(1.15,.274,.06),vec3f(.951,.014,.173),smoothstep(.76,.99,f.seed));
    let petal = select(poppy,vec3f(1.17,1.058,.89),white);
    let tint = select(vec3f(.13,.047,.089),vec3f(1.17,.58,.015),white);
    let pollen = (.96+.24*hash(f.clip.xy))*tint;
    let color = mix(pollen,petal*(.59+.35*r+.18*vein),smoothstep(.218,.27,r));
    return finish(color,f.clip.xy);
  }
`

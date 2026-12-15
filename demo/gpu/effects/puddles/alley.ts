export const alley = /* wgsl */ `
  @group(0) @binding(1) var puddles: texture_2d<f32>;

  fn bokeh(p: vec2f, tint: vec3f, size: f32) -> vec3f {
    let d = length(p)/size;
    let bulb = 1.-smoothstep(.59,1.23,d);
    return tint*(bulb*.74+.28*exp(-.45*d)+.17*exp(-5.*abs(d-.89)));
  }

  fn street(p: vec2f) -> vec3f {
    var c = mix(vec3f(.031,.088,.157),vec3f(.074,.471,.579),.68*smoothstep(.0,.34,.48-abs(p.x+.12)));
    let block = floor((p.x+u.knobs.z*.32)*8.);
    let night = hash(vec2f(block,21.));
    let w = fract((p.x+u.knobs.z*.32)*8.);
    let top = night*.47+.07;
    c *= .75+.25*smoothstep(top-.03,top+.033,p.y);
    c += .26*night*vec3f(.16,.48,.89)*smoothstep(.1,.3,w)*(1.-smoothstep(.66,.92,w));
    let k = p+vec2f(u.knobs.z*.24+u.time*.002,.0);
    for (var i=0;i<3;i++) {
      let j = f32(i);
      let pitch = .136+j*.083;
      let slot = floor((k.x+j*.72)/pitch);
      let t = hash(vec2f(slot,11.+j));
      let l = vec2f((fract((k.x+j*.72)/pitch)-.5)*pitch,k.y-.03-j*.159-.23*t);
      let tint = mix(vec3f(.204,.997,1.),vec3f(1.22,.57,.18),step(.48,t));
      c += bokeh(l,tint,(.014+.028*t)*(.76+.3*j))*(.39+.39*t);
    }
    let lamp = p-vec2f(-.451+.147*(u.knobs.z-.5),.365);
    let post = (1.-smoothstep(.01,.022,abs(lamp.x)))*(1.-step(.0,lamp.y));
    c *= 1.-post*.75;
    c += bokeh(lamp,vec3f(1.56,.88,.26),.048)+.64*vec3f(1.,.473,.22)*exp(-9.*length(lamp));
    return c*vec3f(.96,.99,1.1);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.018;
    let h = p.y+.11;
    if (h>0.) { return finish(street(vec2f(p.x,h)),pixel.xy); }
    let uv = vec2f(p.x*16.,-h*62.);
    let ij = vec2i(floor(uv)) & vec2i(31);
    let wet = textureLoad(puddles,ij,0).x;
    let warp = hash(floor(p*vec2f(72.,982.)));
    let x = p.x+.036*(warp-.5)+sin(p.y*461.+u.time*2.)*.007;
    var col = street(vec2f(x,-h*1.48+warp*.04))*(.333+.47*wet*u.knobs.w);
    col += vec3f(.004,.076,.126)*(1.-wet);
    let cell = vec2f(p.x*8.,p.y*24.);
    let phase = hash(floor(cell));
    let t = fract(u.time*1.58+phase);
    let r = abs(length(fract(cell)-.5)-t*.45);
    col += vec3f(.343,.873,1.116)*step(phase,u.knobs.y)*wet*(1.-smoothstep(.01,.05,r))*(1.-t);
    col *= 1.-.72*exp(-length((p-vec2f(.0,-.276))*vec2f(7.,24.)));
    return finish(col,pixel.xy);
  }
`

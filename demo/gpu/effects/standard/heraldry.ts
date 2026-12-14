export const heraldry = /* wgsl */ `
  @group(0) @binding(2) var seal: texture_2d<f32>;
  @group(0) @binding(3) var textile: texture_2d<f32>;
  @group(0) @binding(4) var linear: sampler;

  fn ink(d: f32) -> f32 {
    let aa = 1. / u.size.y;
    return 1. - smoothstep(-aa, aa, d);
  }

  fn bronze(p: vec2f, n: vec3f, sun: vec3f) -> vec3f {
    let data = textureSample(seal,linear,p*.5+.5);
    let amount = .26 + 1.81*u.knobs.y;
    let bump = (data.rg - vec2f(128./255.))*2.;
    let face = normalize(n + vec3f(bump*amount, .56));
    let patina = smoothstep(.49,.84,data.b) * u.knobs.z;
    let dye = mix(vec3f(.94,.468,.098),vec3f(.015,.178,.169),patina);
    let light = max(.0,dot(face,sun));
    let reflected = reflect(vec3f(0.,0.,-1.),face);
    let spec = pow(max(0.,dot(reflected,sun)),23.);
    let band = smoothstep(.67,.74,cos(reflected.y*7.+reflected.x*1.7));
    return dye * (.51 + .44*light + .39 * data.a * amount + .17*band) +
           vec3f(1.,.947,.756)*(.68*spec+.07*band+.22*light*light);
  }

  @fragment fn fragment(input: Cloth) -> @location(0) vec4f {
    let uv = input.uv;
    let x = uv.x * 2. - 1.;
    let p = vec2f(x*.243, .351 - uv.y*(.773-.131*abs(x)));
    let tile = textureSample(textile,linear,fract(p*3.87));
    let yarn = (tile.rgb-vec3f(.5,.5,1.))*u.knobs.w;
    let n = normalize(input.normal+.58*yarn);
    let sun = normalize(vec3f(.62+.24*sin(u.time*.74),.56,.3));
    let light = max(0.,dot(sun,n));
    let satin = pow(max(0.,dot(normalize(sun+vec3f(.0,.0,1.)),n)),18.);
    let edge = min(.243-abs(p.x),.73*min(uv.y,1.-uv.y));
    let star = (p-vec2f(0.,.037))/.162;
    let r = length(star);
    let ring = abs(r-1.058)*.162;
    let line = min(abs(edge-.013)-.0041, abs(edge-.031)-.00124);
    let ribbon = min(line,min(ring-.002,abs(ring-.009)-.0009));
    var cloth = mix(vec3f(.535,.012,.087),vec3f(.963,.034,.072),.59+.36*light);
    cloth = mix(cloth,vec3f(.97,.61,.133),ink(ribbon));
    let pos = vec2f(p.x,fract((p.y+.43)*11.)-.5);
    let gems = abs(abs(pos.x)-.196)+abs(pos.y)*.038;
    let rhombus = abs(p.x) + .52*abs(p.y+.259);
    let base = min(gems-.0084, min(abs(rhombus-.051)-.0029,rhombus-.024));
    cloth = mix(cloth,vec3f(1.,.803,.324),ink(base));
    cloth *= (.47+.52*light+.22*yarn.x+.18*yarn.y);
    cloth += vec3f(.99,.703,.426)*satin*.42;
    cloth *= 1.-.49*exp(-17.*abs(r-.94));
    let gold = bronze(star,normalize(input.normal*.35+vec3f(0.,0.,1.)),sun);
    let color = mix(cloth,gold,ink((r-.965)*.162));
    return finish(color,input.clip.xy);
  }
`

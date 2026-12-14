export const towers = /* wgsl */ `
  @group(0) @binding(1) var district: texture_2d<f32>;
  const cell = .081;
  const pink = vec3f(1.,.116,.387);
  const ice = vec3f(.047,.875,.994);
  const amber = vec3f(1.,.539,.16);
  fn edge(d: f32) -> f32 {
    let aa = .89/u.size.y;
    return 1.-smoothstep(-aa,aa,d);
  }

  fn skyline(base: vec3f, p: vec2f, row: i32) -> vec3f {
    let far = f32(row);
    let side = i32(textureDimensions(district,0).x);
    let coord = p.x/cell+.367*far+f32(side)*.5;
    let k = clamp(i32(floor(coord)),0,side-1);
    let block = textureLoad(district,vec2i(k,row),0);
    let x = (fract(coord)-.5)*cell;
    let seed = hash(vec2f(f32(k),far+16.05));
    let bias = 1.-far*.26;
    let landmark = row==1 && (k==21 || k==28);
    let rise = select(.0109*block.x+.013*far,.509,landmark);
    let roof = p.y-rise;
    if (roof>.109) { return base; }
    let beacon = min(2.7,block.w);
    let inset = step(-.083,roof)+step(-.049,roof)+step(-.028,roof);
    let radius = cell*(.26+.217*seed)-inset*.0043;
    let sideWall = abs(x)-radius;
    let out = max(sideWall,roof);
    let sunward = select(-x,x,p.x<.0);
    let width = .014*(seed-.5);
    let plane = 1.+.38*step(width,sunward)+.27*exp(-84.*abs(sunward-radius));
    let dusk = mix(vec3f(.022,.022,.108),vec3f(.229,.056,.237),far*.39);
    let glow = vec3f(block.y,block.z,block.z*.46);
    let neon = mix(ice,pink,step(.55,seed));
    let pane = vec2f(x*142.,p.y*115.);
    let room = hash(floor(pane)+f32(k)*28.41);
    let lit = step(.32,room)*smoothstep(.09,.28,fract(pane.y))*smoothstep(.19,.47,fract(pane.x));
    let band = step(.43,hash(vec2f(floor(pane.y),f32(k))));
    let window = mix(neon,vec3f(.847,.646,.891),.4*room)*(.17+.42*room*band);
    var facade = dusk*plane+glow*.23;
    facade += (window*bias+glow*1.33)*lit*step(-.006,radius-abs(x))*step(.02,-roof);
    let trim = exp(-515.*abs(sideWall));
    facade += trim*(neon*(.48+.72*seed)+glow+.25);
    facade += (neon+.49*glow)*exp(-348.*abs(roof+.021))*.88;
    if (landmark) {
      let rib = smoothstep(.92,1.,cos(820.*x));
      facade += amber*(.31+.61*rib)*smoothstep(-.26,-.02,roof);
    }
    let mast = select(.026,.081,landmark);
    let pillar = max(abs(x)-.0015,abs(roof-mast*.47)-mast*.57);
    var c = mix(base,dusk+neon*.119,edge(pillar));
    c = mix(c,facade,edge(out));
    c += neon*.15*exp(-94.*abs(out));
    let flash = .61+.39*sin(3.*u.time+seed*27.);
    let distance = length(vec2f(x,roof-mast));
    c += (pink+.56*amber)*beacon*flash*(.53*exp(-84.*distance)+edge(distance-.0029));
    return c;
  }
`

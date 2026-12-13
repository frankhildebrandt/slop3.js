/** Recessed shop fronts, windows and light boxes facing the street. */
export const shops = /* wgsl */ `
  const pink = vec3f(3.9,.026,.29);
  const amber = vec3f(3.75,.77,.083);
  const cyan = vec3f(.014,1.44,2.92);
  const violet = vec3f(.91,.12,3.28);

  fn neon(seed: f32) -> vec3f {
    return select(select(pink, amber, seed>.28),select(cyan,violet,seed>.8),seed>.45);
  }
  fn box(p: vec2f, size: vec2f) -> f32 {
    let d = abs(p) - size;
    return length(max(d,vec2f(0.))) + min(max(d.x,d.y),0.);
  }
  fn tube(d: f32, width: f32) -> f32 {
    let t = abs(d) / width;
    return 1.-smoothstep(.63,1.7,t) + .48*exp(-t*.39);
  }

  fn facade(p: vec3f) -> vec3f {
    let side = sign(p.x);
    let st = vec2f(-p.z*.24, p.y*.36) + vec2f(step(0.,side)*.5, 0.);
    let cell = floor(st);
    let f = fract(st);
    let h = hash(cell + side*41.);
    let accent = neon(h);
    let grid = fract(f * vec2f(6.,3.));
    let bars = step(.09,grid.x) * step(.09,grid.y);
    let stone = vec3f(.009,.013,.036) * (1. - .22*step(.5,fract(st.y*30.)));
    let panes = step(box(f-.5,vec2f(.43,.293)),0.);
    let inside = hash(floor(st * vec2f(6.,1.)));
    var color = stone + panes * (accent*(.026 + .102*h)*bars*step(.23,inside)*step(.41,h));
    color += accent * tube(f.x-.946,.002) * step(.69,h);
    if(cell.y < 1.) {
      let columns = step(.08, f.x)*step(f.x,.91);
      let stripes = step(.92,fract(f.y*27.));
      let warm = mix(accent,amber,.52);
      let rack = smoothstep(.74,.78,fract(f.y*6.));
      let shelf = .025 + bars * (.02 + inside*.073) + stripes*.011 + rack*.055;
      let shop = warm * shelf * step(.1,inside) * (.67+.3*cos(f.x*36.));
      color = mix(stone, shop, step(f.y,.79)*columns);
      let signage = .056 + .39 * bars + .14 * step(.63,fract(f.x*13.));
      color += accent * signage * step(abs(f.y-.885),.075);
      color += accent * tube(f.y-.78,.007);
      color += warm*.27*step(.46,h)*tube(abs(f.x-.5)-.39,.003);
      color += warm * .61 * tube(f.y-.061,.009);
    }
    if (f.x < .055) { color = stone * (.45 + .38*cos(f.x*144.)); }
    return color;
  }

  fn banner(q: vec2f, seed: f32) -> vec3f {
    let c = neon(seed);
    let rim = tube(box(q, vec2f(.88,.965)),.022);
    let point = vec2f(q.x,fract((q.y+1.)*2.)*2.-1.);
    let n = floor((q.y+1.)*2.);
    let icon = hash(vec2f(n,seed));
    let glyph = select(abs(length(point)-.51),
      min(abs(abs(point.x) + .68*abs(point.y)-.57),abs(length(point)-.14)),icon>.43);
    let bar = abs(box(point, vec2f(.48,.073)));
    let d = select(glyph, min(glyph,bar),icon>.75);
    return c * (.037 + rim*.64 + tube(d,.064)*1.08) + vec3f(.105,.089,.18)*rim;
  }

  fn skyline(rd: vec3f) -> vec3f {
    let p = rd.xy / max(.001,-rd.z);
    let halo = exp(-length(p - vec2f(.04,.18))*7.);
    var c = vec3f(.022,.027,.117) + halo*vec3f(.91,.07,.29);
    let disk = length(p - vec2f(.04,.18));
    c += (1.-smoothstep(.109,.111,disk)) * vec3f(4.,.53,.27) * smoothstep(.04,.17,fract(p.y*51.));
    for(var i=0;i<3;i++){
      let k = f32(i);
      let x = p.x * (30.-k*8.) + 4.4*k;
      let seed = hash(vec2f(floor(x),k));
      let top = seed*(.16 + abs(p.x)*1.42) - .017 - k*.029;
      if (p.y < top) {
        let windows = vec2f(x,p.y*12.) * 9.;
        let cell = hash(floor(windows));
        let lamp = step(.59,cell) * step(.28,fract(windows.x)) * step(.52,fract(windows.y));
        c = vec3f(.067,.009,.078) * (1.3-.48*k) + neon(cell) * lamp*.48;
      }
    }
    return c;
  }
`

/** Ridgelines and distinct layers of pine silhouettes behind the lit clearing. */
export const sky = /* wgsl */ `
  fn band(x: f32) -> f32 {
    let v = fract(x);
    return mix(hash(vec2f(floor(x), 17.)), hash(vec2f(floor(x) + 1., 17.)), v*v*(3.-2.*v));
  }
  fn pines(q: vec2f, f: f32) -> f32 {
    let x = q.x * f;
    let n = hash(vec2f(floor(x), f));
    let h = (.55 + n * .95) / f * 3.8;
    let t = q.y / h;
    let d = abs(fract(x) - .5 + (n - .5) * .23);
    let needles = .76 + .26 * fract(t * 7. + n) + .13 * band(t * 58. + n * 492.);
    let width = max(.024, (.42 - .42*t) * needles);
    return (1. - smoothstep(width, width + .051, d)) * (1. - smoothstep(.95, 1., t));
  }

  fn twilight(rd: vec3f) -> vec3f {
    let q = vec2f(atan2(rd.x, -rd.z), asin(rd.y));
    let y = max(q.y, 0.);
    let sun = vec2f(.08, .135);
    let halo = exp(-length((q - sun) * vec2f(2., 4.4)));
    var c = mix(vec3f(.85, .22, .22), vec3f(.006, .013, .072), smoothstep(.0, .47, y));
    c += halo * vec3f(.54, .19, .14) + vec3f(.082, .026, .1) * exp(-abs(y-.28)*8.);
    let st = q * 103.;
    let speck = hash(floor(st));
    c += smoothstep(.19, .41, y) * step(.9, speck) *
      exp(-length(fract(st)-.5)*22.) * (1. + sin(speck*789.+u.time)*.4);
    let m = q - vec2f(-.14, .349);
    c += vec3f(.94, .82, .53) * ((1.-smoothstep(.058,.059,length(m))) *
      smoothstep(.057,.059,length(m - vec2f(.02,.016))) * 3. + .19 * exp(-length(m)*12.));
    for (var i=0; i<4; i++) {
      let k = f32(i);
      let x = q.x + 5.*k + u.travel*.025*k;
      let ridge = .045 + .18 * abs(sin(x*2.2+k)) + .21*band(x*5.) +
        .046*band(x*20.) + .012*band(x*97.) + .004*band(x*204.);
      let h = ridge * (.95-k*.15) - .029 - k*.018;
      let forest = pines(vec2f(x,q.y-h), 148.-k*36.);
      let edge = max(forest, 1.-smoothstep(h-.002,h+.001,q.y));
      let tint = mix(vec3f(.155, .091, .255), vec3f(.009, .023, .078), k/3.);
      let haze = exp(-max(0.,q.y)*9.)*(.57-.15*k);
      c = mix(c, tint+vec3f(.18,.27,.49)*haze+vec3f(.28,.06,.12)*halo*(1.-k/4.),edge);
    }
    return c;
  }
`

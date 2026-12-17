/** Ray intersections with the cylindrical hull and the individual ribs give each streak its own depth. */
export const tunnel = /* wgsl */ `
  const plasma = vec3f(.081,1.17,3.14);
  const gold = vec3f(5.,.39,.027);
  const pink = vec3f(2.8,.044,1.23);
  fn pulse(d: f32, width: f32) -> f32 {
    let x = abs(d)/width;
    return (1. - smoothstep(.24, 1., x)) + .35 * exp(-x*.31);
  }

  fn plates(p: vec3f) -> vec3f {
    let turn = atan2(p.y,p.x)/6.2831853 + .5;
    let coordinate = vec2f(turn*36. + .22*sin(p.z*.52), p.z*.415);
    let f = fract(coordinate)-.5;
    let id = floor(coordinate);
    let seed = hash(id);
    let d = abs(f);
    let panel = smoothstep(.014,.034,.5-max(d.x,d.y));
    var rgb = vec3f(.034,.042,.102) * panel * (.33+seed);
    rgb += vec3f(.067,.117,.3)*pulse(f.x-.43,.015);
    let race = turn*6. + .045*p.z;
    let rail = abs(fract(race)-.5);
    let color = select(plasma,gold,cos(floor(race)*3.14) < 0.);
    rgb += color * (pulse(rail-.29,.028) + pulse(rail-.347,.008)) * (.66+.34*seed);
    rgb += pink * pulse(d.x-.306,.053) * step(.81,seed) * step(.29,d.y);
    rgb += vec3f(.84,.92,1.)*pulse(f.y-.34,.042)*step(.9,seed);
    return rgb;
  }

  fn gateColor(p: vec3f, ring: f32, radius: f32) -> vec3f {
    let turn = atan2(p.y,p.x)/6.2831853 + .5;
    let segment = turn * 12. + ring * .21;
    let d = abs(fract(segment)-.5);
    let n = hash(vec2f(floor(segment),ring));
    let seam = smoothstep(.003,.021,.5-d);
    let r = length(p.xy)-radius;
    let accents = select(plasma,pink,fract(ring*.2)<.32);
    let hot = fract(ring*.14286) > select(.63, .28, u.focus == 3.);
    let light = select(accents,gold,hot);
    let radiance = .53 + .47 * smoothstep(.05,.1,d);
    let wear = vec3f(.046,.091,.163)*(.4+n) * (1.+cos(r*36.)*.32);
    let warning = pulse(fract(turn*128.)-.5,.23) * step(abs(r-.42),.061);
    let width = select(.077, .16, hot && u.focus == 3.);
    var surface = wear + light * (pulse(r-.07,width)*radiance + pulse(r-.28,.021)*.48);
    surface += (vec3f(1.6,2.6,3.9)*pulse(r-.14,.026) + warning) * step(.38,n);
    return surface * seam;
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> Surface {
    let cam = track(u.time,u.travel);
    let eye = cam[3].xyz;
    let uv = frag.xy / u.size + jitter(u.time)*vec2f(-.5,.5);
    let rd = (cam * vec4f(viewRay(uv),0.)).xyz;
    let a = dot(rd.xy,rd.xy);
    let b = dot(rd.xy,eye.xy);
    var t = min(99.,(sqrt(b*b-a*(dot(eye.xy,eye.xy)-23.04))-b) / max(a,.000001));
    var c = plates(eye+rd*t);
    var halo = vec3f(0.);
    let start = floor(-eye.z/4.2);
    for (var i=1;i<=23;i++) {
      let ring = start + f32(i);
      let gap = (-ring*4.2 - eye.z) / rd.z;
      if (gap>t || gap<.1) { break; }
      let p = eye+rd*gap;
      let radius = 3.41 + .43*cos(ring*1.37);
      let d = length(p.xy)-radius;
      if(d>0.) {
        t=gap;
        c=gateColor(p,ring,radius);
        break;
      }
      halo += vec3f(.028,.062,.165)*exp(d*5.);
    }
    let center = exp(-length(rd.xy)*31.);
    let haze = vec3f(.12,.084,.27)*pow(t*.011,1.45);
    let core = vec3f(3.8,.9,.34) * center;
    let power = .89 + .38*cos(eye.z*.13);
    return Surface(vec4f((c+halo+haze+core)*power/u.radianceScale,1.),depthOf(t));
  }
`

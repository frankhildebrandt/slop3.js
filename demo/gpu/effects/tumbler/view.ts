import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const view = skyNoiseWgsl + /* wgsl */ `
  fn inlay(distance: f32, gauge: f32) -> f32 {
    return 1.-smoothstep(gauge-.00081,gauge+.00081,abs(distance));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let scale = min(1.,1.096*u.size.x/u.size.y);
    let p = (screen(pixel.xy)+u.look*.015)/scale;
    let m = motion.data[0];
    let r = length(p);
    let angle = atan2(p.y,p.x);
    let arcs = .5+.5*cos(angle*16.+.241);
    let patina = skyCloud(p*6.,1.);
    let burnish = skyNoise(p*97.+patina*.876);
    let specular = .317+.683*pow(saturate(cos(angle-2.283)),4.);
    let gold = vec3f(1.13,.702,.271)*(.281+.527*specular+.357*burnish);
    let plate = vec3f(.036,.257,.231)*(.198+1.131*patina)*(.662+.338*arcs);
    var c = mix(vec3f(.014,.028,.058),plate,exp(-2.817*abs(r-.421)))+.036*burnish;
    let angleInSector = (fract(angle*2.54648+.5)-.5)*.392699;
    let sector = vec2f(cos(angleInSector),sin(angleInSector))*r;
    let tip = abs(sector.y)+abs(sector.x-.531)*.471;
    let spacing = r-.537-.097*arcs;
    let spoke = inlay(sector.y,.00116)+inlay(tip-.071,.0023)+inlay(tip-.053,.001);
    let incised = inlay(spacing,.0014)+inlay(spacing-.013,.0031);
    let filigree = (spoke+incised)*smoothstep(.449,.477,r);
    c = mix(c,gold*.892,saturate(filigree));
    let ticks = step(.344,abs(fract(angle*30.56)-.5))*inlay(r-.464,.011);
    c += gold*(inlay(r-.419,.004)+inlay(r-.438,.0017)+inlay(r-.451,.003)+ticks*.759);
    let teal = vec3f(.082,.83,.563);
    let emblem = length(sector-vec2f(.523,0.));
    c += teal*exp(-abs(r-.413)*26.)*arcs*(.257+.561*m.x);
    c += teal*exp(-emblem*37.)*(.172+.439*m.x);
    c += gold*inlay(emblem-.023,.0025);
    c += vec3f(.617,.344,.119)*specular*exp(-7.12*abs(r-.418));
    return pigment(c);
  }
`

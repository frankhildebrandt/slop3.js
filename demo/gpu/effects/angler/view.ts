export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.021;
    let m = motion.data[0];
    let shift = motion.data[1];
    let size = .218*min(1.,.817*u.size.x/u.size.y);
    let ray = pow(saturate(cos(p.x*24.+p.y*11.+sin(u.time*.341))),5.);
    var c = mix(vec3f(.028,.03,.146),vec3f(.027,.369,.41),pow(p.y+.501,2.1));
    c += ray*vec3f(.035,.143,.121)*(p.y+.53);
    let angle = .671*m.x;
    let bulb = vec2f(1.173*cos(angle)-.871*sin(angle),.871*cos(angle)+1.173*sin(angle));
    let d = length(p-(bulb+shift.xy-vec2f(.471,.149))*size);
    c += vec3f(.129,1.,.835)*exp(-d*(28.-20.*m.z));
    for (var k=0;k<3;k++){
      let f = f32(k);
      let s = p.x*(16.-f*2.)+.89*f-.015*u.look.x;
      let seed = hash(vec2f(floor(s),f));
      let y = p.y+.523-.143*seed*(f+1.)*.568-.008*m.w;
      let x = fract(s)-.5-.066*cos(24.*y+u.time*.73);
      let h = y-abs(x)*.284+.036;
      let arms = min(abs(x),abs(abs(x)-.306+exp(-58.*abs(h+.106))*.292));
      let body = step(arms,.073-y*.427)*step(h,.0);
      let tip = length(vec2f((arms-.027)*.07,h));
      c = mix(c,vec3f(.124,.107,.342)-.048*f,body);
      c += vec3f(.687,.123,.471)*exp(-tip*70.);
    }
    let pos = p*13.-vec2f(.5*sin(u.time),u.time*.5);
    let bubble = hash(floor(pos));
    let r = length(fract(pos)-vec2f(.458,bubble));
    c += step(.78,bubble)*.316*exp(-abs(r-.071)*88.);
    return finish(c,pixel.xy);
  }
`

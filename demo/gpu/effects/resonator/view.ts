export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.036;
    let ear = motion.data[0];
    let h = p.y+.259;
    var c = mix(vec3f(.064,.046,.202),vec3f(.042,.454,.48),saturate(.58+p.x+ear.y*.15));
    c *= .386+.41*smoothstep(.31,.33,abs(h))+.473*exp(-abs(h)*9.);
    let r = length(p*vec2f(.96,1.))-.051*sin(p.x*3.+u.time);
    let ray = pow(saturate(cos(r*39.-.039*ear.z-3.1*u.time)),24.);
    c += vec3f(.028,.192,.208)*ray*exp(-1.6*r)*ear.x;
    let size = .217*min(1.,.823*u.size.x/u.size.y);
    for(var i=1;i<=9;i++){
      let sample = motion.data[i];
      let x = f32(i)-5.;
      let dx = p.x-x*size*.46;
      let tint = mix(vec3f(1.,.24,.42),vec3f(.17,.807,.973),saturate(x*.27+.5));
      let beam = exp(-156.*dx*dx-4.*abs(p.y-.089*sample.y));
      c += tint*.452*beam*(.17+.832*sample.y);
      if(h<0.){
        let flicker = sin(h*325.+x*51.+u.time*4.);
        c += tint*exp(-abs(dx+flicker*.015)*42.+h*6.)*(.22+.35*sample.y);
      }
    }
    return finish(c,pixel.xy);
  }
`

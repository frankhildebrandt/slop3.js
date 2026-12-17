export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.039;
    let m = motion.data[0];
    let r = length(p);
    let angle = atan2(p.y,p.x);
    let rays = .5+.5*cos(angle*24.+motion.data[2].x*.323);
    var c = mix(vec3f(.023,.037,.087),vec3f(.063,.411,.338),exp(-r*1.713)*(.58+.42*rays));
    let border = abs(fract(vec2f(angle*2.546,r*7.-m.x))-.5);
    c += vec3f(.56,.242,.077)*step(min(border.x,border.y),.013)*.284;
    let light = saturate(cos(angle*11.+m.x*6.28));
    c += vec3f(.082,.83,.563)*exp(-abs(r-.413)*26.)*light*(.26+.541*m.x);
    c += vec3f(.838,.43,.132)*exp(-abs(r-.424)*166.);
    return finish(c,pixel.xy);
  }
`

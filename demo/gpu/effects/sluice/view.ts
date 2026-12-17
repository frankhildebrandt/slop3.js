export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.02;
    let m = motion.data[0];
    let grid = abs(fract(p*17.)-.5);
    let ray = pow(saturate(cos(p.x*45.+3.*p.y+sin(u.time)*.42)),4.);
    var c = mix(vec3f(.061,.083,.167),vec3f(.121,.34,.373),p.y+.6);
    c += .034*ray+.07*step(min(grid.x,grid.y),.021)*m.w;
    for (var k=0;k<4;k++){
      let f = f32(k);
      let r = length(p-vec2f(.529*cos(2.42*f+.36),.273*sin(3.43*f-.8)));
      c += vec3f(.146,.279,.351)*(1.-smoothstep(.0,.034,abs(r-.142)));
      c += .137*exp(-abs(r-.142)*222.);
    }
    return finish(c,pixel.xy);
  }
`

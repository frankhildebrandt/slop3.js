export const hills = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sun = vec2f(-.435,.238)+.067*u.look;
    let radius = length(p-sun);
    var rgb = mix(vec3f(1.06,.826,.464),vec3f(.088,.467,.584),smoothstep(-.04,.53,p.y));
    let cloud = skyCloud(vec2f(p.x*3.-.033*u.time,p.y*11.),0.);
    rgb += vec3f(.68,.44,.321)*smoothstep(.44,.82,cloud);
    for (var i = 0; i<5; i++) {
      let n = f32(i);
      let x = p.x+.15*n+u.look.x*.006*n;
      let y = .036+.077*sin(x*6.2+.47*n)+.064*skyNoise(vec2f(x*5.,n))-.053*n;
      let frost = mix(vec3f(.44,.66,.64),vec3f(.085,.251,.165),n*.24);
      let grain = skyCloud(vec2f(x*18.,p.y*52.),0.);
      let cliff = frost+vec3f(.49,.37,.068)*grain*(.44+.56*u.knobs.w);
      rgb = mix(rgb,cliff,1.-smoothstep(y-.014,y+.006,p.y-.023*grain));
    }
    rgb += vec3f(1.24,.814,.392)*exp(-3.62*radius)+.62*(1.-smoothstep(.066,.087,radius));
    for (var k = 0; k<3; k++) {
      let cell = p*(6.+f32(k)*5.)+vec2f(-.21*u.time+sin(f32(k)+u.time*.32),-.09*u.time);
      let s = skyHash(floor(cell));
      let point = fract(cell)-.3-.33*vec2f(s,fract(s*17.));
      let size = abs(s-.719);
      rgb += vec3f(.96,.781,.307)*step(.741,s)*(.14+.66*smoothstep(.19,.27,size))*
        (1.-smoothstep(.018,.052+.32*size,length(point)));
    }
    return finish(rgb,pixel.xy);
  }
`

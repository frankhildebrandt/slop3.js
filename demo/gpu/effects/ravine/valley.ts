export const valley = /* wgsl */ `
  @group(0) @binding(1) var relief: texture_2d<f32>;
  fn column(i: u32) -> vec4f {
    let side = textureDimensions(relief,0).x;
    return textureLoad(relief,vec2i(vec2u(i%side,i/side)),0);
  }

  fn silhouette(x: f32) -> vec4f {
    let n = f32(textureDimensions(relief,0).x);
    let i = saturate(.5+.47*x)*(n*n-2.);
    return mix(column(u32(i)),column(u32(i)+1u),fract(i));
  }

  fn falls(x: f32) -> f32 {
    let veil = min(abs(x+.165)-.056,abs(x+.279)-.016);
    let steps = min(abs(x-.294)-.032,abs(x-.349)-.012);
    return min(min(steps,veil),min(abs(x+.538)-.039,abs(x-.024)-.01));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let x = p.x+.027*u.look.x;
    let h = silhouette(x);
    let floorY = -.264+h.w;
    let y = p.y-floorY;
    let stone = skyCloud(vec2f(32.*x,p.y*4.),1.);
    let trees = skyCloud(vec2f(44.*x,p.y*22.),0.);
    let rock = skyNoise(vec2f(x*135.,p.y*3.1))-.5;
    let haze = skyCloud(vec2f(5.*x-u.time*.04,p.y*16.),1.);
    let sun = length(p-vec2f(.184,.284));
    let glow = vec3f(1.,.714,.301)*exp(-6.3*sun);
    var c = mix(vec3f(1.24,.896,.553),vec3f(.16,.6,.756),smoothstep(.11,.49,p.y));
    c += glow+.35*smoothstep(.46,.84,haze);
    c = mix(c,vec3f(1.3,1.17,.817),ink(sun-.064));
    let jagged = .126*(stone-.5)+.026*rock;
    let step1 = .73*h.x+jagged+.03-y;
    let step2 = .713*h.y+jagged*.53+.076*(trees-.5)-y;
    c = mix(c,vec3f(.344,.594,.566)+.21*stone+glow+.12*exp(-20.*abs(step1)),ink(-step1));
    c = mix(c,vec3f(.086,.378,.381)+.13*stone+.25*trees+.63*glow,ink(-step2));
    c += vec3f(.35,.44,.34)*exp(-32.*abs(step2-.097))*haze;

    let curtain = falls(x);
    let lip = (.51+.62*u.knobs.x)*h.z+.048*(stone-.45)*smoothstep(0.,.055,curtain);
    let drop = lip-y;
    let wall = vec3f(.041,.132,.178)+vec3f(.172,.263,.167)*(stone+.4*rock);
    let moss = smoothstep(.42,.68,trees-.71*drop+.23*stone);
    let forest = mix(wall,vec3f(.069,.352,.192)+vec3f(.37,.32,.06)*stone,moss);
    let rim = vec3f(.529,.671,.184)*exp(-26.*abs(drop))*(.2+trees);
    c = mix(c,forest+rim+.19*glow,ink(-drop));
    let thread = skyNoise(vec2f(319.*x,1.));
    let spout = skyCloud(vec2f(191.*x,7.*y+u.time*4.53),0.);
    let water = vec3f(.093,.462,.619)+vec3f(.872,.501,.414)*(.26*thread+.69*spout+.292);
    let foam = exp(-56.*abs(drop))+.35*exp(-271.*abs(curtain));
    c = mix(c,water+foam,ink(curtain+.011*(thread-spout)-.022*max(drop-.19,0.))*ink(-drop-.006));
    let spray = skyCloud(vec2f(x*8.+.2*u.time,24.*p.y-.48*u.time),1.);
    if (y<0.) {
      let wave = skyCloud(vec2f(14.*p.x,193.*y+u.time*1.66),0.);
      let bank = abs(x)+.88*y+.16*wave;
      let light = smoothstep(.06,.44,bank);
      c = mix(vec3f(.059,.779,.715),vec3f(.024,.197,.24),light)*(.57+.92*wave);
      c += vec3f(.908,1.,.782)*(.62*smoothstep(.606,.89,wave)+.42*exp(-28.*abs(curtain+.28*y+.11*(wave-.5))));
    }
    let mist = exp(-10.*abs(y)-9.*max(curtain,0.))*(.33+1.42*u.knobs.w)*(.39+spray);
    c = mix(c,vec3f(.789,1.,.946),saturate(mist));
    let bow = length(p-vec2f(.07,-.433));
    c += vec3f(.44,.391,.18)*mist*exp(-92.*abs(bow-.32));
    c += vec3f(.115,.291,.456)*mist*exp(-93.*abs(bow-.299));
    c = bridge(p,c);
    let leaves = skyCloud(p*80.,0.);
    let bank = abs(p.x)-.59-.59*p.y+.091*(trees-.46)+.118*(leaves-.48);
    let shade = vec3f(.015,.083,.103)+vec3f(.019,.131,.086)*(trees+.44*leaves);
    let crown = vec3f(.227,.407,.042)*exp(-19.*abs(bank))*(.31+.94*leaves);
    c = mix(c,shade+crown,ink(-bank));
    return finish(c,pixel.xy);
  }
`

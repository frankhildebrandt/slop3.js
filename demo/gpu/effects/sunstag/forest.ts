export const forest = /* wgsl */ `
  fn jagged(x: f32, seed: f32) -> f32 {
    let p = vec2f(x, seed);
    return skyNoise(p)*.63 + skyNoise(p*2.7)*.24 + skyNoise(p*7.8)*.085 + skyNoise(p*24.)*.042;
  }

  fn fir(p: vec2f, freq: f32, seed: f32, size: f32) -> f32 {
    let i = floor(p.x * freq);
    let f = hash(vec2f(i,seed));
    let y = p.y / (size * (.42+f*.73));
    let x = abs(fract(p.x * freq) - .5 + .13*(f-.5));
    let needle = .254 + .215*fract(8.*y+f) + .112*skyNoise(p*327.);
    let w = needle*(1.-y)*(1.+.61*size);
    return max(x-w,y-1.);
  }

  fn dust(p: vec2f, t: f32) -> vec3f {
    let q = vec2f(p.x+.052*t, p.y-.035*t)*vec2f(13.,9.);
    let k = hash(floor(q));
    let d = fract(q) - .5 + .28*vec2f(sin(k*300.+t),cos(k*130.-t));
    let star = max(abs(d.x),abs(d.y)) + 3.*min(abs(d.x),abs(d.y));
    let flicker = k*k*k*(.6+.4*sin(3.76*t+67.*k));
    return vec3f(1.,.669,.223)*flicker*(1.-smoothstep(.012,.126,star)+.36*exp(-14.*length(d)));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let p = screen(frag.xy);
    let pace = .093*u.time + .29*u.travel;
    let aspect = min(1.,u.size.x/u.size.y);
    let sun = vec2f(-.21*aspect,.018+.172*u.knobs.z);
    let r = length(p-sun);
    let horizon = vec3f(1.,.47,.218);
    var sky = mix(horizon, vec3f(.29,.094,.36), smoothstep(.054,.59,p.y));
    let streaks = skyCloud(vec2f(2.1*(p.x+.21*pace),18.*p.y),0.);
    sky += vec3f(.211,.136,.065) * smoothstep(.425,.733,streaks);
    sky += vec3f(.89,.48,.056)*exp(-4.1*r);
    let disk = 1.-smoothstep(.174,.176,r);
    sky = mix(sky,vec3f(1.21,1.12,.742)+p.y*.586,disk);
    sky += .193*(1.-smoothstep(0.,.0017,abs(r-.19)));
    var color = sky;
    for (var j = 0; j < 4; j++) {
      let k = f32(j);
      let x = p.x + pace*(.053+.072*k) + .029*u.look.x;
      let height = jagged(x*(2.32+.91*k),k*4.71+8.);
      let side = smoothstep(.16,.94,abs(p.x));
      let hill = .012 - .062*k + .235*side + (.251-.033*k)*(height-.41);
      let rock = vec3f(.265,.117,.309) + (.244-.072*k)*vec3f(1.35,.52,.18);
      let mist = smoothstep(.0,.21,hill-p.y);
      let ridge = mix(rock,vec3f(.9,.32,.282), .5*mist+.34*exp(-4.*r));
      color = mix(color,ridge,1.-smoothstep(-.001,.001,p.y-hill));
    }
    for (var j = 0; j < 3; j++) {
      let k = f32(j);
      let x = p.x+pace*(.55+.41*k) + .034*u.look.x;
      let y = p.y + .239 + .069*k - .086*skyNoise(vec2f(4.*x,32.+k));
      let h = (.081+.07*k)*(.59+1.88*smoothstep(.26,.78,abs(p.x)));
      let edge = fir(vec2f(x,y),34.-12.*k,7.+k,h);
      let trees = vec3f(.277,.09,.218) - k*vec3f(.096,.031,.058) + .059*max(0.,.27-p.y);
      color = mix(color,trees,1.-smoothstep(.0,.018,min(y*50.,edge)));
    }
    let ground = -.37 + .014*sin(17.*(p.x+pace)) + .014*skyNoise(vec2f((p.x+pace)*85.,12.));
    color = mix(color,vec3f(.091,.034,.126),1.-smoothstep(ground,ground+.003,p.y));
    let moss = vec2f((p.x+pace)*382.,(p.y-ground)*39.);
    let sprig = fract(moss.x + moss.y*.54);
    let tip = .21 + hash(vec2f(floor(moss.x+moss.y*.54),3.));
    let blade = 1.-smoothstep(.16,.34,abs(sprig-.5) + max(0.,moss.y)*.14/tip);
    let floorLight = vec3f(.98,.392,.091)*(.4+.5*hash(vec2f(floor(moss.x),9.)));
    color = mix(color, floorLight, blade*smoothstep(-.24,.14,moss.y)*(1.-smoothstep(tip-.13,tip,moss.y))*.84);
    let leaves = dust(p, u.time) + dust(p*1.51+.111, u.time*1.46);
    color += leaves * 1.38 * u.knobs.w;
    return finish(color,frag.xy);
  }
`

export const summit = /* wgsl */ `
  fn valley(p: vec2f) -> vec3f {
    let pan = track.camera.x * .052 + u.look.x * .035;
    let q = p + vec2f(pan,.025*u.look.y);
    let sun = vec2f(-.19*min(1.,1.3*u.size.x/u.size.y),.158+.123*u.knobs.w);
    let d = length(q - sun);
    let glow = vec3f(.956,.402,.104) * exp(-5.*d);
    var sky = mix(vec3f(1.24,.707,.423),vec3f(.167,.192,.465),smoothstep(.046,.57,p.y));
    let mist = skyCloud(vec2f(2.4*q.x-.046*u.time,q.y*16.),1.);
    sky += (.18*mist-.091) + .5*glow;
    sky = mix(sky,vec3f(1.26,1.09,.75),mask(d-.131));
    sky += glow*.6;
    sky = mix(sky,vec3f(1.19,.612,.458)+glow*.71,.72*smoothstep(.55,.83,mist));
    let x = q.x+.068*pan;
    let ridges = skyCloud(vec2f(x*5.,8.23),2.);
    let crags = skyCloud(vec2f(x*23.,8.4),2.)-.5;
    let ridge = .019+.25*ridges+.052*crags;
    sky = mix(sky,vec3f(.584,.397,.536)+glow*.38,mask(p.y-ridge));
    let peak = .278*min(1.,1.25*u.size.x/u.size.y);
    let dx = x-peak;
    let side = max(.93*dx,-1.06*dx);
    let tooth = max(.398-side,.304-abs(dx+.168)*.98);
    let spine = max(tooth,.097+.065*sin(11.*x))+.052*crags+.052*(ridges-.47);
    let y = spine-p.y;
    let high = skyCloud(vec2f(32.*x+15.*p.y,6.*p.y),1.);
    let low = skyCloud(vec2f(17.*x-13.*p.y,12.*p.y),0.);
    let fault = .055*(low-.48) - .32*y;
    let shade = smoothstep(-.01,.015,dx-fault+.044*(high-.48));
    let snow = smoothstep(.124,.183,p.y+.118*(high-.49)+.071*(low-.52)-.041*shade);
    let slate = mix(vec3f(.649,.34,.391),vec3f(.217,.202,.386),shade);
    let blush = mix(vec3f(1.23,.818,.604),vec3f(.469,.475,.707),shade);
    let ice = mix(slate,blush,snow)+.19*(high-.47)+.14*(low-.5);
    sky = mix(sky,ice,mask(-y));
    sky = mix(sky,vec3f(.988,.581,.459)+glow,.53*exp(-10.*abs(p.y-.065)));
    for(var i=0;i<3;i++){
      let k = f32(i);
      let z = q.x+pan*(.67+k*.72)+8.3*k;
      let fold = .165*skyCloud(vec2f(z*2.8,7.96+k),0.)-.044-.093*k;
      let forest = .014*skyNoise(vec2f(z*324.,k));
      let fir = mix(vec3f(.32,.247,.412),vec3f(.036,.114,.21),.48*k);
      sky = mix(sky,fir+.3*glow+.14*exp(-13.*abs(p.y-fold+.077)),mask(p.y-fold-forest));
    }
    let fog = .17*skyCloud(vec2f(q.x*4.2-.018*u.time,p.y*23.),0.);
    sky += vec3f(.25,.58,.799)*(fog+.39*exp(-10.*abs(p.y+.346)));
    return sky + .25*glow;
  }
`

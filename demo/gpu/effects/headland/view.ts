import { waves } from '../../../../examples/webgpu-ocean-waves.js'
import { weather } from './weather.js'

export const view = [weather, ...waves, /* wgsl */ `
  fn fork(y: f32, bearing: f32) -> f32 {
    let a = skyNoise(vec2f(32.*y,bearing));
    let b = skyNoise(vec2f(113.*y,bearing+1.));
    return .062*(a-.5)+.028*(b-.5)+.028*sin(13.*y);
  }

  fn squall(p: vec2f, bolt: f32) -> vec3f {
    let sky = motion.data[0]; let storm = motion.data[1];
    let a = p*vec2f(2.84,5.64)+vec2f(u.time*.091,.0);
    let density = skyCloud(a,2.);
    let trail = skyCloud(a*2.824+density+u.time*.029,1.);
    let cloud = density + .427*trail + storm.y*.167 + .181*p.y;
    let edge = exp(-8.*abs(cloud-.611));
    let cold = mix(vec3f(.277,.457,.648),vec3f(.092,.161,.281),smoothstep(.342,.999,cloud));
    let overcast = vec3f(.042,.056,.134)+vec3f(.109,.201,.226)*trail;
    var c = mix(cold,overcast,smoothstep(.601,.95,cloud))+.138*edge;
    let mist = exp(-7.*abs(p.y+.119))*(.791+.263*density);
    c += vec3f(.693,.576,.512)*mist*(.74-.32*storm.y-.317*sky.y);
    c += sky.x*vec3f(.136,.194,.211)*(.538+.461*density);
    let distance = length(p-vec2f(bolt,.257));
    let thunder = sky.z*(.33+.817*trail);
    c += vec3f(.661,.792,1.)*thunder*(.174+1.772*exp(-5.41*distance));
    if(sky.z>.015){
      let dx = p.x-bolt+.176*(p.y-.17)+fork(p.y,sky.w);
      let branch = p.y-.262;
      let offset = dx+.578*branch-.527*(fork(p.y,21.)-fork(.262,21.));
      let side = exp(-644.*abs(offset))*smoothstep(-.243,.0,branch)*step(branch,0.);
      let flash = 4.3*exp(-391.*abs(dx))+exp(-89.*abs(dx))+2.*side;
      c += vec3f(.742,.813,1.)*flash*thunder;
    }
    let beam = p-beacon();
    let theta = 2.723+.342*u.time+u.travel*.728;
    let aim = beam.y-.226*beam.x*sin(theta);
    let cone = 1.-smoothstep(.009+.141*abs(beam.x),.034+.263*abs(beam.x),abs(aim));
    c += vec3f(1.,.723,.341)*(1.156*cone*exp(-3.92*abs(beam.x)))*(.69+.72*trail);
    return c;
  }

  fn swell(p: vec2f, horizon: f32, bolt: f32) -> vec3f {
    let sky = motion.data[0];
    let wind = motion.data[1].x;
    let q = p-origin();
    let depth = 1./max(.096,horizon-p.y+.093);
    let field = vec2f(p.x*19.7,-8.12)*depth;
    let swell = oceanSurface(field,u.time,.541+.42*wind,.463+.291*sky.y);
    let foam = whitewater(p);
    let ripple = skyNoise(p*vec2f(73.,259.)+field*.153+u.time*1.11);
    let water = mix(vec3f(.013,.079,.153),vec3f(.121,.387,.463),smoothstep(-.42,.621,swell.z));
    let surf = line(p,foam);
    let pressure = length(vec2f(q.x,surf*4.))/scale();
    let crests = (.512+.517*swell.w)*smoothstep(.537,.984,foam);
    let breakwater = (1.-smoothstep(1.47,2.067,pressure))*(.19+.761*crests);
    let sparkle = smoothstep(.7,.873,ripple+.28*swell.z);
    var c = water*(.304+.563*foam+.49*ripple);
    c += vec3f(.584,.817,.94)*(breakwater+.62*swell.w+.216*crests+.391*sparkle);
    let light = exp(-17.7*abs(q.x+.098*swell.x))*(.086+.768*crests);
    c += vec3f(.961,.581,.197)*light+vec3f(.386,.524,.793)*sky.z*exp(-8.*abs(p.x-bolt));
    return mix(c,vec3f(.431,.544,.667)+sky.z*.312,.683*exp(-31.*abs(horizon-p.y)));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let bolt = (-.41+.153*cos(motion.data[0].w))*min(1.,.692*u.size.x/u.size.y);
    let horizon = -.627*scale()+.009*(skyNoise(vec2f(p.x*47.+u.time,1.))-.5);
    let sea = swell(p,horizon,bolt);
    var c = sea;
    if(p.y>horizon) { c = squall(p,bolt); }
    return pigment(c+mist(p));
  }
`].join('\n')

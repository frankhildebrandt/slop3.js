import { stars } from '../../../../examples/webgpu-starfield.js'
import { camera } from './camera.js'
import { dust } from './dust.js'
import { planet } from './planet.js'

export const view = [...stars, camera, planet, dust, /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let at = p+u.look*.018;
    let nebula = skyCloud(at*vec2f(3.21,6.42),1.);
    let cloud = skyCloud(at*12.98+nebula,0.);
    let band = exp(-6.43*abs(at.y-.381*at.x-.043+.384*(nebula-.5)));
    var c = mix(vec3f(.117,.052,.216),vec3f(.023,.026,.097),saturate(at.y+.51));
    c += vec3f(.302,.163,.327)*band*(nebula+cloud*.62);
    c += nightSky(normalize(vec3f(at.x,1.,at.y)),u.time)*.918;
    let aspect = u.size.x/u.size.y;
    let center = vec2f(-min(.483,.238*aspect),.289-.113*smoothstep(.745,1.47,aspect));
    let radius = min(.142,.106*aspect);
    c = giant((at-center)/radius,c);
    let survey = p.x+.031*motion.data[0].y;
    let ridge = skyCloud(vec2f(survey*5.61,3.8),1.);
    let rocks = skyNoise(vec2f(survey*63.,3.19));
    let floor = floorY()+.089+.111*(ridge-.487)+.119*abs(p.x)+.013*rocks;
    let crest = floor+.109*(.76+skyCloud(vec2f(survey*3.21,4.6),1.)-.5);
    c += vec3f(.92,.463,.513)*exp(-6.813*abs(at.y-floorY()-.167))*.447;
    if(p.y<crest) {
      let shade = skyCloud(vec2f(26.*(p.x-.71*p.y)+.27*rocks,12.*p.y),1.);
      c = vec3f(.224,.157,.326)+vec3f(.423,.264,.216)*smoothstep(.283,.714,shade+.136*ridge);
      c += .217*exp(-49.*abs(crest-p.y));
      c *= .744+.256*rocks;
    }
    if(p.y<floor) { c = regolith(p,floor,rocks); }
    return pigment(c);
  }
`].join('\n')

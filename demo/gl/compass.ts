import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { mosaic } from '../../examples/webgl-atlas-tiles.js'
import { reliefMap } from '../../examples/webgl-parallax.js'
import { finish } from '../../examples/webgl-surface-detail.js'
import { enamel } from '../../examples/webgl-tangent-normal.js'
import { compassRose } from './compass-rose.js'
import { navigation } from './navigation.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(shapes, skyNoiseGlsl, compassRose)
const post = source(shapes, skyNoiseGlsl, mosaic, reliefMap, enamel, finish, navigation, /* glsl */ `
  vec2 edgeSlope(highp sampler2D plate, vec2 uv) {
    vec2 d = 1.1 / size;
    float h = textureLod(plate, uv+vec2(d.x,0.),0.).a - textureLod(plate, uv-vec2(d.x,0.),0.).a;
    float v = textureLod(plate, uv+vec2(0.,d.y),0.).a - textureLod(plate, uv-vec2(0.,d.y),0.).a;
    return -vec2(h,v) * 1.6;
  }

  void main() {
    float scale = (.358 + .044 * travel) * min(1.,size.x/size.y * 1.18);
    vec2 screen = (gl_FragCoord.xy-.5*size)/(scale*size.y);
    float tilt = .48+.13*sin(.66*time)+.23*look.y;
    vec2 p = (screen - look*.112 + vec2(.01,.04)) / vec2(1.,cos(tilt));
    p = turn(-.21-.089*sin(.45*time))*p;
    float r = length(p);
    vec3 blue = mix(vec3(.35,.056,.046),vec3(.018,.36,.48),dial.x);
    vec3 color = shackle(chart(screen+.12*look,blue),p);
    float rim = length(p*vec2(1.,.973) + vec2(-.016,.062));
    float flutes = cos(atan(p.y,p.x)*186.);
    vec3 brass = vec3(1.,.61,.20);
    vec3 caseColor = brass*(.48+.085*flutes+.24*cos(12.*p.x)+.09*cos(rim*224.));
    color = mix(color,caseColor,1.-smoothstep(1.013,1.019,rim));
    vec2 local = clamp(.5+.498*p,.002,.998);
    vec3 grid = vec3(1.,224.,16.);
    vec2 uv = s3TileUv(local,vec2(0.),grid);
    vec3 point = vec3(p + vec2(.34,-.76),-1.95);
    vec3 normal = vec3(0.,0.,1.);
    vec2 raised = engrave(source,uv,point,normal,.875,dial.y*.038);
    vec4 plate = textureLod(source,raised,0.);
    vec4 patina = wornMetal(source,uv,size.x/8.5,.23);
    vec2 bevel = clamp(.5 + edgeSlope(source,raised)*dial.z,0.,1.);
    vec3 n = glazeNormal(point,normal,uv,bevel,patina.yz*dial.w);
    vec3 key = normalize(vec3(-.73+.56*sin(time),.52,.77));
    vec3 reflected = reflect(normalize(point),n);
    float broad = .4+.5*max(0.,dot(n,key));
    float window = exp(-abs(reflected.x+.27+.24*sin(.8*time))*9.);
    float glint = pow(max(0.,dot(key,reflected)),mix(60.,9.,patina.w*dial.w));
    float gold = plate.r;
    vec3 paint = tileColor(source,local,0.,grid,vec4(blue,.48)) * .64;
    vec3 face = mix(.26*blue+paint,brass*(.55+plate.g*.71),gold) * broad;
    face += vec3(1.,.85,.5) * (glint+.32*window) * (.39+gold*.77);
    face *= mix(1.,patina.x*patina.x,dial.w);
    face *= .58+.42*smoothstep(.52,.72,plate.a);
    float sheen = .57+.43*cos(atan(p.y,p.x)*3.+.67*time);
    face = mix(face,brass*(.49+sheen*.65+.21*cos(r*184.)+.1*flutes),smoothstep(.925,.988,r));
    face += vec3(1.,.89,.69)*smoothstep(.8,1.,sheen)*exp(-abs(r-.97)*64.);
    face = pointer(face,p,1./(scale*size.y));
    face += vec3(.52,.76,1.)*.19 * smoothstep(.0,.056,abs(p.x+.74*p.y-.32)) * falloff((p-vec2(-.63,.46))*1.84);
    color = mix(color,face,1.-smoothstep(.996,1.005,r));
    color *= 1.-.67*smoothstep(.9,2.48,length(screen));
    pixel = vec4(color+.022*(s3Hash(gl_FragCoord.xy)-.5),1.);
  }
`)

export default { fragment, post }

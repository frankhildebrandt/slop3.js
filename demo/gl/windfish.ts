import { veils } from '../../examples/webgl-sky-veils.js'
import { clouds } from '../../examples/webgl-volumetric-clouds.js'
import { shapes } from './shapes.js'
import { source } from './source.js'
import { streamer } from './streamer.js'

const fragment = source(shapes, veils, clouds, streamer, /* glsl */ `
  vec3 daybreak(vec2 p, vec2 sun) {
    vec3 ray = normalize(vec3(p.x, p.y - .043, .64));
    vec3 sky = mix(vec3(1., .669, .459), vec3(.085, .34, .64), smoothstep(-.15, .41, p.y));
    sky += vec3(.03, .154, .175) * falloff((p - vec2(-.24, .36)) * 2.);
    sky += iridescence(normalize(vec3(p.x, p.y + .01, 1.18)), time + 8. * travel, 1) * (2.5 * dial.y);
    float d = length(p - sun);
    sky += vec3(1., .52, .22) * (.75 * exp(-6.2 * d) + .17 * exp(-84. * abs(d - .147)));
    sky = mix(sky, vec3(1., .99, .81), ink(d - .105));
    vec2 drift = vec2(time * 10. + 190. * travel, time * -1.5);
    S3CloudHit deck = cloudDeck(volume, vec3(0., 348., 0.), ray, gl_FragCoord.xy, drift, .14 + .76 * dial.x);
    vec3 cumulus = deck.color.rgb * vec3(.99, 1.08, 1.33) + vec3(.11, .115, .215);
    vec2 deckUV = 4. * ray.xz / max(.17, .02-ray.y) - drift * .012;
    float wisps = s3CloudShape(deckUV, 1.);
    cumulus *= .83+.32*wisps;
    vec3 haze = mix(vec3(.119,.226,.521), vec3(.984,.68,.505), smoothstep(-.49,-.062,p.y));
    haze += vec3(.33,.31,.36) * smoothstep(.43,.76,wisps) * dial.x;
    sky = mix(sky, haze, 1. - smoothstep(-.31,.02,p.y));
    return mix(sky, cumulus, deck.color.a * smoothstep(.02,.19,-p.y));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - size*.5) / size.y;
    float scale = min(1., size.x / size.y * .91);
    vec2 p = uv - look * .042;
    vec2 sun = vec2(.41 * scale, .085 + dial.w * .36);
    vec3 sky = daybreak(p, sun);
    vec2 drift = vec2(.061 * (travel - .5), .013 * sin(.92 * time) + .12 * (travel - .5));
    p = (uv + look * .036 - drift) / scale;
    sky = carp(sky, p - vec2(-.402, .336), .35, .085 + .054 * sin(.84 * time), 2.4, vec3(.079,.294,.52));
    sky = carp(sky, p - vec2(-.123, -.219), .474, -.015 + .038 * cos(1.27 * time), 3.8, vec3(.996,.565,.111));
    sky = carp(sky, p - vec2(-.421,.018), .848, .132 + .036 * cos(.76*time), .85, vec3(.97,.186,.151));
    sky += .028 * (s3Hash(gl_FragCoord.xy) - .5);
    pixel = vec4(sky * max(.70,1. - .20 * dot(uv,uv)), 1.);
  }
`)

export default { fragment, volume: 'cloud' as const }

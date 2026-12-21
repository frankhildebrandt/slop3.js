import { bubble } from '../../examples/webgl-soap-film.js'
import { tunnel } from '../../examples/webgl-spectral-tunnel.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(bubble, tunnel, shapes, /* glsl */ `
  vec3 spectrum(float phase) {
    vec3 hue = .5 + .5 * cos(phase + vec3(0., 2.0944, 4.1888));
    return vec3(.035, .012, .091) + hue * hue * vec3(1., .89, 1.24);
  }

  vec3 currents(vec2 p) {
    vec3 color = vec3(.002, .003, .021);
    float pulse = dial.x * (.48 + .42 * cos(4. * time));
    float twist = .48 + dial.z * 1.9;
    for (int i = 0; i < 36; i++) {
      float lane = float(i) / 36.;
      float depth = fract(lane + time * .144);
      float band = dial.x * (.5 + .5 * sin(lane * 34. + 2. * time));
      vec3 center = s3TunnelAxis(depth, time);
      vec2 ray = p * -center.z - center.xy;
      float angle = atan(ray.y, ray.x + .000001);
      float local = angle + twist * (depth - .5) + .36 * time;
      vec3 point = filament(local, lane, time, band, pulse);
      float distance = abs(length(ray) - length(point.xy - center.xy)) / -center.z;
      float thickness = .00135 + .0031 * depth * depth;
      float contour = .85 * ink(distance - thickness) + .19 * exp(-distance * 139.);
      float beads = pow(.5 + .5 * cos(28. * local - time * 4.), 25.);
      float energy = .26 + .32 * band + .63 * beads;
      float fade = smoothstep(0., .14, depth) * (1. - smoothstep(.87, 1., depth));
      vec3 hue = spectrum(6.28318 * dial.w + 6.8 * depth + .47 * sin(3. * angle));
      color += fade * energy * (hue * contour + .033 * hue * exp(-distance * 21.));
    }
    vec2 eye = p - s3TunnelAxis(0., time).xy / 8.;
    return color + vec3(.79, .37, .1) * (falloff(eye * 31.) + .087 * falloff(eye * 6.));
  }

  vec3 spheres(vec3 rgb, vec2 p) {
    for (int i = 0; i < 11; i++) {
      float k = float(i);
      float direction = k * 2.4 + time * .133;
      float radius = .019 + .006 * k + .073 * step(9.5, k);
      vec2 center = (.29 + .112 * sin(4.71 * k + .38 * time)) * vec2(cos(direction), sin(direction));
      center.x += .061 * sin(k * 14. + time * .49);
      center.y += .061 * cos(time * .82 + k);
      center += (travel - .5) * vec2(.23, -.14) * k * .1;
      vec2 q = (p - center) / radius;
      if (dot(q, q) > 1.) continue;
      float phase = time * 1.43 + k + dial.w * 6.28318;
      vec3 film = bubbleOver(rgb, q, phase, dial.y);
      vec2 mirror = turn(-.42) * (q - vec2(-.37, .64));
      mirror.y += mirror.x * mirror.x;
      float reflection = falloff(mirror * vec2(5., 25.));
      rgb = film + dial.y * vec3(.56, .87, .92) * reflection;
    }
    return rgb;
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float zoom = (.66 + .33 * travel) * min(1., 1.23 * size.x / size.y);
    p = (p + .035 * look) / zoom;
    vec3 light = spheres(currents(p), p);
    vec3 rgb = pow(1. - exp(-1.36 * light), vec3(.4545));
    pixel = vec4(rgb, 1.);
  }
`)

export default { fragment }

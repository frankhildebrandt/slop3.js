export const floor = /* wgsl */ `
  @group(0) @binding(6) var reflected: texture_2d<f32>;

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> Surface {
    let c = caveCamera();
    let uv = pixel.xy / u.size;
    let ray = (c * vec4f(viewRay(uv), 0.)).xyz;
    let eye = c[3].xyz;
    if (ray.y > -.001) { return Surface(vec4f(.012,.008,.035,1.), 1.); }
    let t = -eye.y / ray.y;
    let p = eye + t * ray;
    let grain = skyNoise(p.xz * 5. + vec2f(.41, .33));
    let ripple = vec2f(sin(p.z * 38. - u.time * 1.83 + grain * 2.), cos(p.x * 16. - p.z * 18. + u.time));
    let n = normalize(vec3f(ripple.x * .048, 1., ripple.y * .068));
    let glow = illuminate(p, n);
    let pond = textureSampleLevel(reflected, linear, uv + ripple * vec2f(.006,.012) * grain, 0.).rgb;
    let edge = smoothstep(.22, 1., 1. - abs(dot(normalize(ray), n)));
    let color = glow * vec3f(.098,.078,.127) * (.57 + .53 * grain) + pond * (.27 + edge * .61);
    return Surface(vec4f(color, 1.), depthOf(t));
  }
`

export const finishCave = /* wgsl */ `
  @group(0) @binding(1) var canvas: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;
  @group(0) @binding(3) var glow: texture_2d<f32>;
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = pixel.xy / u.size;
    let sharp = textureSampleLevel(canvas, linear, p, 0.).rgb;
    let halo = textureSampleLevel(glow, linear, p, 0.).rgb;
    let color = sharp + max(vec3f(0.), halo - .038) * .51;
    return finish(film(color), pixel.xy);
  }
`

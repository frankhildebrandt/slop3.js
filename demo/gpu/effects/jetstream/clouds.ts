export const clouds = /* wgsl */ `
  @group(0) @binding(1) var volume: texture_3d<f32>;
  @group(0) @binding(2) var wrap: sampler;

  fn vapor(p: vec3f) -> f32 {
    return textureSampleLevel(volume, wrap, p / 64., 0.).r;
  }

  fn density(p: vec3f) -> f32 {
    let q = p * vec3f(.81, 1.7, .79) + vec3f(17.,19.,.29 * u.time);
    let large = vapor(q);
    let detail = .56 * vapor(q * 3.04) + .26 * vapor(q * 7.3) + .18 * vapor(q * 16.31);
    return smoothstep(.01, .24, (.81 * large + .56 * detail) - .68 - .34 * (p.y + 1.06));
  }

  fn cloudDeck(ray: vec3f, sun: vec3f, horizon: vec3f) -> vec3f {
    if (ray.y >= -.02) { return horizon; }
    var color = vec3f(0.);
    var transmit = 1.;
    let facing = pow(saturate(dot(ray, sun)), 7.);
    let dawn = u.knobs.w;
    let rim = mix(vec3f(.48,.091,.17), vec3f(1.96,1.03,.61), dawn) * (.53 + facing);
    let shade = mix(vec3f(.045,.03,.112), vec3f(.176,.153,.334), dawn);
    let stepSize = 1.59 / 25.;
    let jitter = .44 + .12 * hash(floor(ray.xy * 530.));
    for (var i = 0; i < 25; i++) {
      let d = (.24 + (f32(i) + jitter) * stepSize) / -ray.y;
      let p = ray * d;
      let v = density(p);
      if (v > .006) {
        let edge = saturate((v - density(p + sun * .2 + vec3f(.0,.12,.0))) * 1.31);
        let scattered = shade * (1.19 + .34 * p.y) + rim * (.043 + .97 * edge);
        let weight = 1. - exp(-v * .62);
        color += transmit * weight * scattered;
        transmit *= 1. - weight;
        if (transmit < .02) { break; }
      }
    }
    let haze = 1. - smoothstep(.02, .197, -ray.y);
    return mix(color + transmit * shade, horizon, haze * haze);
  }

  fn atmosphere(ray: vec3f, sun: vec3f) -> vec3f {
    let h = u.knobs.w;
    let day = smoothstep(0., .85, h);
    let horizon = mix(vec3f(.37,.084,.14), vec3f(1.64,.511,.211), day);
    let top = mix(vec3f(.003,.006,.041), vec3f(.021,.106,.372), day);
    let height = normalize(vec3f(ray.x, 3.14 * ray.y, ray.z));
    let sky = morning(ray, sun, top, horizon);
    var light = skyGradient(height.y, horizon, top) + sky - skyGradient(ray.y,horizon,top);
    let ribbon = skyCloud(ray.xy * vec2f(4.,46.) + vec2f(u.time*.032,0.), .8);
    light = mix(light, .19 * vec3f(1.,.57,.53), .45 * smoothstep(.46,.72,ribbon));
    let d = length(sun - ray);
    light += vec3f(1.45, .53, .094) * exp(-5. * d) * day;
    let belt = horizon * .31 + light * .63;
    if (ray.y < .0) { light = cloudDeck(ray,sun,belt); }
    return light + vec3f(1., .34, .12) * day * exp(-11.2*d);
  }
`

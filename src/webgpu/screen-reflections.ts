/** Trace an upward glossy surface against resolved depth. Return reflected color and its blend weight. */
export const mirrorRayWgsl = /* wgsl */ `
  fn mirrorRay(view: vec3f, camera: mat4x4f, projection: mat4x4f, inverse: mat4x4f, wetness: f32,
      scene: texture_2d<f32>, depth: texture_depth_2d) -> vec4f {
    let normal = normalize(cross(dpdy(view), dpdx(view)));
    let up = (camera * vec4f(normal, 0.)).y;
    let ray = reflect(normalize(view), normal);
    let facing = saturate(dot(normalize(-view), normal));
    let gloss = smoothstep(.88, .999, up) * (.06 + wetness * .48) * pow(1. - facing, 1.65);
    if (gloss < .004 || ray.z > .15 || view.z < -80.) { return vec4f(0.); }
    var stride = .1 - view.z * .03;
    var p = view + normal * (.025 - view.z * .004);
    let size = vec2f(textureDimensions(depth));
    for (var i = 0.; i < 32.; i += 1.) {
      p += ray * stride;
      let clip = projection * vec4f(p, 1.);
      let coord = clip.xy / clip.w * vec2f(.5, -.5) + .5;
      let edge = min(coord, 1. - coord);
      if (clip.w <= 0. || min(edge.x, edge.y) <= 0.) { break; }
      let texel = vec2i(coord * size);
      let z = textureLoad(depth, texel, 0);
      let hit = inverse * vec4f(0., 0., z, 1.);
      let behind = hit.z / hit.w - p.z;
      if (behind > .0 && behind < stride * 2.5 + .15) {
        let weight = smoothstep(0., .08, min(edge.x, edge.y)) * (1. - i / 32.);
        return vec4f(textureLoad(scene, texel, 0).rgb, gloss * weight);
      }
      stride *= 1.08;
    }
    return vec4f(0.);
  }
`

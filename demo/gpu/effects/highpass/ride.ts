import { focus } from '../../../../examples/camera-tracking.js'
import { chase } from '../../../../examples/camera-boom.js'
import { gust } from '../../../../examples/camera-shake.js'
import { summit } from '../../../../examples/camera-landmark.js'
import type { Stage } from '../stage.js'

const ridge = (x: number, z: number) => 14 - .3 * Math.abs(z) + 3 * Math.cos(x * .26) + 2 * Math.sin(x * .52)

/** Rebuild the short push-in from an absolute time, so scrolling can seek or reverse the shot. */
export function ride(stage: Stage) {
  const data = new Float32Array(8), buffer = stage.buffer(data.byteLength)
  let previous = NaN, peak = [0, 0, 0]
  stage.prepare = frame => {
    const [, , t, travel, pan, tilt, , , zoom, arm, wind, bias] = frame
    if (bias !== previous) {
      peak = summit(ridge, bias * 70 - 35)!
      previous = bias
    }
    const [x, y] = peak
    const yaw = .42 + .4 * (travel - .5) + .12 * pan + .04 * Math.sin(.38 * t)
    const follow = chase(5.6 + 3.8 * arm, .6 + .62 * tilt - .38 * travel)
    const eye = follow([0, 0, 0], yaw, 0, p => p[2] < 8.1 - .8 * Math.sin(.6 * t))
    const start = [x * .065, y * .054, -1.6] as const
    const track = focus(eye, start, 1.32)
    const shot = track(.12 + .36 * zoom, eye, [0, -.1, 0])
    const [dx, dy, dz] = gust(2, wind)(t % 1.9)
    data.set([eye[0] + dx, eye[1] + dy, eye[2] + dz, shot.zoom, shot.yaw, shot.pitch, t * .82 + travel * 14])
    stage.device.queue.writeBuffer(buffer, 0, data)
  }
  return { buffer }
}

export const camera = /* wgsl */ `
  struct Rig { eye: vec3f, zoom: f32, yaw: f32, pitch: f32, track: f32 }
  @group(0) @binding(1) var<uniform> rig: Rig;

  fn sight(pixel: vec2f) -> vec3f {
    let front = vec3f(-sin(rig.yaw) * cos(rig.pitch), sin(rig.pitch), -cos(rig.yaw) * cos(rig.pitch));
    let right = vec3f(cos(rig.yaw), 0., -sin(rig.yaw));
    let p = screen(pixel) * max(1., 1.12 * u.size.y / u.size.x);
    return normalize(front * rig.zoom + p.x * right + p.y * cross(right, front));
  }
`

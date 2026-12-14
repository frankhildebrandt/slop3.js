import { hull } from '../../../../examples/animation-buoyancy.js'
import { movingWind } from '../../../../examples/animation-wind-frame.js'
import { visibleSwell } from '../../../../examples/webgpu-ocean-grid.js'
import type { Stage } from '../stage.js'

const boats = [[0, 0, 1, -.18], [-6.8, -5.3, .67, .23], [7.6, -4.2, .7, -.35],
  [6.05, -14.4, .6, .1], [-18.7, -19., .82, .16]]

/** The vertices and all five hulls sample one moving wave field. */
export function navigate(stage: Stage) {
  const values = new Float32Array(8 + boats.length * 8)
  const buffer = stage.buffer(values.byteLength)
  let wind = movingWind()
  stage.prepare = frame => {
    const [, , time, travel, look, , , , turn, pitch, , sea] = frame
    if (!frame[14]) wind = movingWind()
    const angle = (turn - .5) * 2.4 + .32 * Math.sin(time * .29)
    const cameraX = (travel - .5) * 4 + look * 1.2
    const heading = wind(angle, time, [cameraX, 11.4])
    const phase = [time * .99, time * 1.56] as const
    const water = { ...heading, phase, swell: .46 * sea }
    values.set([...heading.direction, ...heading.windOffset, ...phase, water.swell, cameraX])
    boats.forEach(([cx, z, scale, yaw], i) => {
      const x = cx + Math.sin(time * .26 + i * 2) * .8 + (travel - .5) * 2.6 - .5
      const boat = hull(x, z, water)
      const lift = visibleSwell(Math.hypot(cameraX - x, 11.4 - z))
      values.set([x, boat.height * lift, z, scale, boat.pitch * pitch, boat.roll * pitch, yaw, i], 8 + i * 8)
    })
    stage.device.queue.writeBuffer(buffer, 0, values)
  }
  return { buffer }
}

export const course = /* wgsl */ `
  struct Boat { position: vec4f, rotation: vec4f }
  struct Fleet { wind: vec2f, shift: vec2f, phase: vec2f, swell: f32, cameraX: f32, boats: array<Boat, 5> }
  @group(0) @binding(1) var<uniform> nav: Fleet;
  fn camera() -> mat4x4f {
    return basis(vec3f(nav.cameraX, 3.7 - .9 * u.look.y + .46 * sin(u.travel * 5.), 11.4), vec3f(0., 2.02, -.5));
  }
  fn sun() -> vec3f { return normalize(vec3f(.55, .28, -1.)); }
  fn rotate(a: f32) -> mat2x2f { return mat2x2f(cos(a), sin(a), -sin(a), cos(a)); }
  fn trim(i: f32) -> vec3f {
    let colors = array<vec3f, 5>(vec3f(.994,.063,.018), vec3f(.968,.43,.02), vec3f(.02,.29,.83),
      vec3f(.21,.034,.27), vec3f(.07,.64,.78));
    return colors[u32(i)];
  }
`

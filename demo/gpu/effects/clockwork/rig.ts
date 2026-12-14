import { foot } from '../../../../examples/animation-stride.js'
import { knee } from '../../../../examples/animation-two-bone.js'
import { eyelid } from '../../../../examples/animation-blink.js'
import { piston } from '../../../../examples/animation-slider-crank.js'
import type { Stage } from '../stage.js'

/** Ground the supporting ankle while the chassis bobs. Both pistons follow the same shaft. */
export function windUp(stage: Stage) {
  const values = new Float32Array(20)
  const buffer = stage.buffer(values.byteLength)
  stage.prepare = frame => {
    const [, , time, travel, , , , , span, lift, eyes, radius] = frame
    const turns = time * .618 + travel - .38
    const angle = turns * Math.PI * 2
    const bob = Math.sin(2 * angle - .9) * .064
    const motor = piston(.064 + radius * .125, .4)
    for (let i = 0; i < 2; i++) {
      const t = turns + i * .5
      const target = foot(t, .23 + span * .32, .09 + lift * .39)
      const slope = Math.sin(target.pitch)
      const heel = .182 * (Math.cos(target.pitch) - 1) + .275 * Math.abs(slope) - .087 * slope
      const leg = knee(target.x, .976 + bob - target.y - heel, .608)
      const pin = motor(t)
      values.set([leg.y, leg.x, leg.toeY, leg.toeX, pin.reach, pin.lift, pin.height, target.pitch], i * 8)
    }
    values.set([bob, angle, eyelid(time - .275 * (1 - eyes)), Math.sin(angle) * .042], 16)
    stage.device.queue.writeBuffer(buffer, 0, values)
  }
  return { buffer }
}

export const brass = /* wgsl */ `
  struct Limb { knee: vec2f, ankle: vec2f, pin: vec2f, height: f32, pitch: f32 }
  struct Rig { limbs: array<Limb, 2>, bob: f32, angle: f32, open: f32, roll: f32 }
  @group(0) @binding(1) var<uniform> rig: Rig;
  fn turn(a: f32) -> mat2x2f { return mat2x2f(cos(a), sin(a), -sin(a), cos(a)); }
`

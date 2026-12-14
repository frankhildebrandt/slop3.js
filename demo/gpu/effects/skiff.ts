import { rowingStroke } from 'slop3.js/animation/rowing'
import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import type { Compose } from './stage.js'
import { passage } from './skiff/passage.js'

const skiff: Compose = async stage => {
  const stroke = rowingStroke({ sweep: [-.88,.81], lift: [.28,-.43], rest: [.1,.11], feather: 2.25 })
  const data = new Float32Array(4)
  const rig = stage.buffer(data.byteLength)
  stage.prepare = (values, time) => {
    const phase = .34*time + .64*values[3]
    const { sweep, lift } = stroke(1, phase, .14+.86*values[8])
    data[0] = sweep
    data[1] = lift
    rig.write(data)
  }
  const boat = await stage.layer(skyNoiseWgsl + passage)
  const layers = [boat(rig.view)]
  return () => paint => paint('screen', layers)
}

export default skiff

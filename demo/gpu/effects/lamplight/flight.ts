import { EmitterList } from 'slop3.js/lighting/emitters'
import { PackedLights } from 'slop3.js/lighting/packed-lights'
import type { Inputs } from '../stage.js'
import type { XYZ } from '../model.js'

export const count = 7

/** Rank a wider swarm by distance to the glass and upload only the visible moths. */
export function flight<R>(stage: Inputs<R>) {
  const lights = new PackedLights(count)
  const buffer = stage.buffer(lights.data.byteLength)
  const motes = Array.from({ length: 15 }, (_, i) => ({
    location: [0,0,0] as XYZ, reach: .6, particles: true, visible: true, distance: .75, decay: 2,
    color: i%2 ? { r: .26, g: 1, b: .792 } : { r: .801, g: .482, b: 1 },
    position: { x: 0, y: 0, z: 0 }, intensity: Math.PI,
  }))
  const list = new EmitterList<typeof motes[number]>(3.6,count)
  const weights = new Float32Array(count).fill(1)
  stage.prepare = (values, seconds) => {
    for (let i = 0; i < motes.length; i++) {
      const t = seconds*.46+i*2.662+values[8]*3.65
      const source = motes[i]
      source.position.x = source.location[0] = Math.cos(t)*(1.24+.72*(i%3)) + .084*Math.sin(t*7.)
      source.position.y = source.location[1] = .14+Math.sin(t*1.37+i*7.187)*(1.33+.31*(i%3))
      source.position.z = source.location[2] = .41+Math.sin(t)*(1.68+.13*(i%5))
      source.intensity = Math.PI*(.45+.55*values[11])*(.72+.27*Math.sin(t*4.54))
    }
    list.select(motes, [0,0,0], 3.2)
    if (lights.update(list.lights, weights)) buffer.write(lights.data)
  }
  return buffer.view
}

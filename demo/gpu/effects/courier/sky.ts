import { Object3D } from 'three'
import { CloudDecks } from 'slop3.js/animation/cloud-decks'
import { stripDistance } from 'slop3.js/geometry/strip-distance'
import { Nearest } from 'slop3.js/render/nearest'
import { VolumeBox } from 'slop3.js/three/volume-box'
import type { Inputs } from '../stage.js'

const count = 14
const axis = { east: .96, south: .28 }

/** Follow low and high banks by their closest edges, then project the visible boxes into the sky pass. */
export function banks<R>(stage: Inputs<R>) {
  const storage = stage.buffer(count * 16), data = new Float32Array(count * 4)
  const decks = new CloudDecks(.001)
  const bounds = new Object3D()
  const rows = Array.from({ length: 32 }, (_, i) => ({ i, box: new VolumeBox() }))
  const nearest = new Nearest<typeof rows[number]>(count)
  stage.prepare = (values, seconds) => {
    const layers = decks.sample({ cloud: values[10], rain: 0, snow: 0, storms: values[9] })
    const travel = .057 * seconds + values[3] * .32
    for (const { i, box } of rows) {
      const layer = layers[i % 2]
      const x = (i * 2.365 + travel) % 4 - 2
      const z = Math.cos(i * 87.13) * .61
      const size = .095 + (.19 + .076 * Math.sin(i * 31)) * layer.cover
      box.place(bounds, x, z, layer.base, layer.thickness, size, size * .6, axis)
    }
    const clouds = nearest.select(rows, ({ box: { center: p, halfSize: r } }) =>
      stripDistance(p.x, p.y - .74, p.z, axis, r.x, r.z))
    for (let j = 0; j < count; j++) {
      const { i, box: { center: p, halfSize: r } } = clouds[count - j - 1].item
      data[j * 4] = p.x
      data[j * 4 + 1] = (p.y - .74) * 1.43 + p.z * .125
      data[j * 4 + 2] = r.x
      data[j * 4 + 3] = r.y * (.73 + .21 * Math.cos(i * 2.76))
    }
    storage.write(data)
  }
  return storage.view
}

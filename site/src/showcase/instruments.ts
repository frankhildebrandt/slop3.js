import { loft } from 'slop3.js/geometry/loft'
import { roundedBox } from 'slop3.js/geometry/rounded-box'
import { finish, Model, smooth } from './mesh.js'

/** Revolve a profile around the vertical axis, or point its axis toward the viewer. */
function turn(profile: [number, number][], forward = false) {
  const shape = smooth(loft(profile.map(([y, r]) => ({ y, radius: [r, r] })), 48))
  if (forward) {
    for (const data of [shape.positions, shape.normals]) {
      for (let i = 1; i < data.length; i += 3) {
        const up = data[i]
        data[i] = -data[i + 1]
        data[i + 1] = up
      }
    }
  }
  return shape
}

export function arcade() {
  const model = new Model()
  model.add(roundedBox([2.5, .52, 1.8], .18), 0x132344, finish.enamel, [0, -.54, 0])
  model.add(roundedBox([2.46, .22, 1.76], .1), 0x2353e0, finish.enamel, [0, -.32, 0])
  const base = turn([[0, .4], [.04, .4], [.1, .32], [.13, .22]])
  model.add(base, 0x101d37, finish.metal, [-.57, -.22, 0])
  model.add(turn([[0, .085], [.91, .085]]), 0xc3e0f6, finish.metal, [-.57, -.16, 0])
  const ball = turn(Array.from({ length: 25 }, (_, i) => {
    const angle = (i / 24 - .5) * Math.PI
    return [.37 * Math.sin(angle), .37 * Math.cos(angle)]
  }))
  model.add(ball, 0xf63244, finish.enamel, [-.57, .64, 0], [0, 1, 0])
  const ring = turn([[0, .24], [.06, .24], [.08, .22]])
  const button = turn([[0, .19], [.1, .19], [.14, .16]])
  for (const [i, color] of [0xffab13, 0x2debda, 0xf9486b].entries()) {
    const x = .22 + i * .33, z = .34 - i * .36
    model.add(ring, 0x0b204a, finish.metal, [x, -.22, z])
    model.add(button, color, finish.enamel, [x, -.17, z], [0, 1 - i * .32, 0])
  }
  return model.pack()
}

export function speaker() {
  const model = new Model()
  model.add(roundedBox([1.66, 2.4, 1.22], .22), 0xf2aa42)
  model.add(roundedBox([1.54, 2.26, .2], .092), 0x122439, finish.metal, [0, 0, .56])
  for (const [y, r] of [[-.36, .64], [.63, .28]]) {
    const rim = turn([[0, r], [.12, r], [.15, .95 * r], [.15, .88 * r], [.09, .83 * r]], true)
    const cone = turn([[0, .3 * r], [.07, .71 * r], [.15, .79 * r], [.1, .87 * r]], true)
    const cap = turn([[0, .4 * r], [.08, .32 * r], [.13, .21 * r], [.15, 0]], true)
    model.add(rim, 0x8db3cb, finish.metal, [0, y, .64])
    model.add(cone, 0x334573, finish.enamel, [0, y, .65], [0, 0, .5])
    model.add(cap, 0xffb837, finish.metal, [0, y, .66], [0, 0, 1])
  }
  return model.pack()
}

export function lens() {
  const model = new Model()
  const barrel = turn([[-.95, .77], [-.85, .86], [-.54, .86], [-.52, .9], [.69, .94], [.75, .9]], true)
  model.add(barrel, 0x182446, finish.metal)
  const rim = turn([[0, .97], [.04, .99], [.075, .97]], true)
  for (let i = 0; i < 10; i++) {
    model.add(rim, i === 9 ? 0xf0453e : 0x263953, finish.metal, [0, 0, -.45 + i * .108])
  }
  const rings = [0x142739, 0x3c55af, 0x191d49, 0x188dde, 0x0b214e]
  for (let i = 0; i < rings.length; i++) {
    const r = .91 - .13 * i
    model.add(turn([[0, r], [.04, r], [.095, r * .9]], true),
      rings[i], i % 2 ? finish.glass : finish.metal, [0, 0, .71 + .053 * i], [0, 0, i * .24])
  }
  model.add(turn([[0, .32], [.06, .27], [.1, .18], [.12, .02]], true),
    0x41a8ff, finish.glass, [0, 0, 1], [0, 0, 1.25])
  return model.pack()
}

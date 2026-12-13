import type { Point3 } from 'slop3.js/frustum'
import { roundedBox } from 'slop3.js/geometry/rounded-box'
import { block } from '../../../examples/geometry-rounded-box.js'
import { finish, Model } from './mesh.js'

const blue = 0x1645fa, white = 0xf1f5fd, orange = 0xff610c, black = 0x202839
const layers = [
  ['blue', 'ivoryRibs', 'ice', 'marble', 'tiles', 'fins', 'orangeRibs', 'steel', 'mark'],
  ['white', 'dark', 'mini', 'blue', 'blue', 'orange', 'grille', 'cobalt', 'slots'],
  ['fins', 'steel', 'white', 'ice', 'blue', 'perforated', 'tiles', 'dark', 'marble'],
] as const

/** Give each of the 27 modules a rigid anchor, including the individual cooling fins and mini blocks. */
export function cube() {
  const model = new Model()
  const solid = block()
  const glass: { anchor: Point3, tint: number }[] = []
  for (const [row, layer] of layers.entries()) {
    for (const [i, kind] of layer.entries()) {
      const anchor: Point3 = [i % 3 - 1, 1 - row, Math.floor(i / 3) - 1]
      switch (kind) {
        case 'orangeRibs': ribs(model, anchor, 0, orange); break
        case 'ivoryRibs': ribs(model, anchor, 0, white); break
        case 'fins': ribs(model, anchor, 2, black); break
        case 'slots': ribs(model, anchor, 1, white); break
        case 'tiles': tiles(model, anchor, 3); break
        case 'mini': tiles(model, anchor, 2); break
        case 'ice': glass.push({ anchor, tint: 0x81dcff }); break
        case 'cobalt': glass.push({ anchor, tint: 0x2465df }); break
        case 'steel': model.add(solid, white, finish.steel, undefined, anchor); break
        case 'marble': model.add(solid, white, finish.marble, undefined, anchor); break
        case 'grille': model.add(solid, white, finish.grille, undefined, anchor); break
        case 'perforated': model.add(solid, blue, finish.grille, undefined, anchor); break
        case 'mark': model.add(solid, blue, finish.logo, undefined, anchor); break
        default: model.add(solid, { blue, dark: black, orange, white }[kind], finish.enamel, undefined, anchor)
      }
    }
  }
  for (const { tint, anchor } of glass) model.add(solid, tint, finish.glass, undefined, anchor)
  return model.pack()
}

function ribs(model: Model, anchor: Point3, axis: number, color: number) {
  const count = 10
  const size: [number, number, number] = [1, 1, 1]
  size[axis] = 1 / count - .015
  const fin = roundedBox(size, .017, 2)
  for (let i = 0; i < count; i++) {
    const center: [number, number, number] = [0, 0, 0]
    center[axis] = (i + .5) / count - .5
    model.add(fin, color, finish.enamel, center, anchor)
  }
}

function tiles(model: Model, anchor: Point3, count: number) {
  const size = 1 / count - .018
  const tile = roundedBox([size, size, size], .03, 2)
  const at = (i: number) => (i + .5) / count - .5
  for (let x = 0; x < count; x++) {
    for (let y = 0; y < count; y++) {
      for (let z = 0; z < count; z++) {
        model.add(tile, 0x153dee, finish.enamel, [at(x), at(y), at(z)], anchor)
      }
    }
  }
}

import type { Point3 } from 'slop3.js/frustum'
import { loft } from 'slop3.js/geometry/loft'
import { sweep } from 'slop3.js/geometry/sweep'
import { roundedBox } from 'slop3.js/geometry/rounded-box'
import { partition } from '../../../demo/voxel/partition.js'
import { trefoil } from '../../../examples/geometry-sweep.js'
import { arcade, lens, speaker } from './instruments.js'
import { mountains } from './terrain.js'
import { finish, Model, smooth } from './mesh.js'

function sphere(radius: number, sides: number) {
  const mesh = smooth(loft(Array.from({ length: sides / 2 + 1 }, (_, i) => {
    const angle = Math.PI * (2 * i / sides - .5)
    const r = radius * Math.cos(angle)
    return { y: radius * Math.sin(angle), radius: [r, r] }
  }), sides, 0, true))
  mesh.normals = mesh.positions.map(p => p / radius)
  return mesh
}

function knot() {
  const model = new Model()
  model.add(smooth(trefoil()), 0x174dff)
  return model.pack()
}

function stone() {
  const model = new Model()
  model.add(sphere(1, 64), 0xffffff, finish.agate)
  return model.pack()
}

function village() {
  const model = new Model()
  for (const { x, y, z, surface } of partition(14)) {
    model.add(surface, 0xffffff, finish.voxel, [x - .5, y - 3.5, z - .5])
  }
  return model.pack()
}

function processor() {
  const model = new Model()
  const board = roundedBox([2.35, .15, 2.35], .069)
  const chip = roundedBox([1.12, .11, 1.12], .046)
  const pin = roundedBox([.045, .035, .28], .013, 2)
  const cross = roundedBox([.28, .035, .045], .013, 2)
  for (const y of [-1, 0, 1]) {
    const anchor: Point3 = [0, y, 0]
    model.add(board, [0x1940be, 0x149dcf, 0x62d6ed][y + 1], finish.circuit, undefined, anchor)
    model.add(chip, 0x123359, finish.metal, [0, .115, 0], anchor)
    for (const sign of [-1, 1]) {
      for (let i = -4; i <= 4; i++) {
        model.add(pin, 0xe8fafc, finish.metal, [i * .11, .085, sign * .66], anchor)
        model.add(cross, 0xe8fafc, finish.metal, [sign * .66, .085, i * .11], anchor)
      }
    }
  }
  return model.pack()
}

/** Separate the RGB phosphors of a miniature display on hover. */
function display() {
  const model = new Model()
  model.add(roundedBox([2.18, 1.72, .69], .18), 0x22446d)
  model.add(roundedBox([1.95, 1.43, .18], .087), 0x081934, finish.metal, [0, .045, .33])
  const stripe = roundedBox([.21, 1.15, .06], .029)
  for (const [i, tint] of [0x10e2ec, 0xffc034, 0x3e70fc, 0xf05995, 0x5be488, 0xf45247].entries()) {
    const x = (i - 2.5) * .28
    model.add(stripe, tint, finish.enamel, [x, .045, .43], [x * .22, 0, .1 + .04 * i])
  }
  model.add(roundedBox([.44, .47, .39], .05), 0x265172, finish.metal, [0, -1., 0])
  model.add(roundedBox([1.4, .14, .75], .068), 0x223858, finish.metal, [0, -1.23, 0])
  return model.pack()
}

/** Subdivide the edges of an icosahedron, then connect adjacent vertices with swept rods. */
function geodesic() {
  const model = new Model()
  const points: Point3[] = []
  const golden = (1 + Math.sqrt(5)) / 2
  function add(x: number, y: number, z: number) {
    const length = Math.hypot(x, y, z)
    points.push([x / length, y / length, z / length])
  }
  for (const a of [-1, 1]) for (const b of [-golden, golden]) {
    add(0, a, b)
    add(a, b, 0)
    add(b, 0, a)
  }
  const distance = (a: Point3, b: Point3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  for (const [i, a] of points.slice().entries()) {
    for (const b of points.slice(0, i)) {
      if (distance(a, b) < 1.1) add(a[0] + b[0], a[1] + b[1], a[2] + b[2])
    }
  }
  const joint = sphere(.06, 12)
  for (const [i, a] of points.entries()) {
    model.add(joint, 0xc5d4ec, finish.metal, a)
    for (const b of points.slice(0, i)) {
      if (distance(a, b) > .65) continue
      const path = [a, b].map(center => ({ center, facing: a, width: .022, thickness: .022 }))
      model.add(smooth(sweep(path, 8)), 0x334161, finish.metal)
    }
  }
  return model.pack()
}

export const families = {
  core: { build: knot, pose: { yaw: .06, pitch: .25, height: 3.66, spacing: 0 } },
  materials: { build: stone, pose: { yaw: .6, pitch: .26, height: 2.29, spacing: 0 } },
  voxel: { build: village, pose: { yaw: .58, pitch: .56, height: 35, spacing: 0 } },
  terrain: { build: mountains, pose: { yaw: .51, pitch: .48, height: 2.94, spacing: 0 } },
  play: { build: arcade, pose: { yaw: -.45, pitch: .47, height: 3.03, spacing: .19 } },
  audio: { build: speaker, pose: { yaw: .45, pitch: .22, height: 3.17, spacing: .29 } },
  post: { build: lens, pose: { yaw: -.63, pitch: .38, height: 3.12, spacing: .43 } },
  webgpu: { build: processor, pose: { yaw: .55, pitch: .53, height: 3.6, spacing: .62 } },
  webgl: { build: display, pose: { yaw: .42, pitch: .22, height: 2.98, spacing: .4 } },
  three: { build: geodesic, pose: { yaw: .65, pitch: .37, height: 2.34, spacing: 0 } },
}

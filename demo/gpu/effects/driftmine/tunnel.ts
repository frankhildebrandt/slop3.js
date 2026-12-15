import { FieldPlan } from 'slop3.js/lighting/field-plan'
import { columnWindow } from 'slop3.js/voxel/column-window'
import { Residency, applyResidency } from 'slop3.js/render/residency'
import { Exchange } from 'slop3.js/render/exchange'
import type { Inputs } from '../stage.js'

const side = 32, size = 4
interface Tile { x: number, z: number, revision: number }
const id = (x: number, z: number) => x + 256*z

function rock({ x, z, revision }: Tile) {
  const cells = new Uint8Array(size*size)
  for (let i=0;i<cells.length;i++) {
    const n = Math.sin(x*33.51+z*7.578+i*43.61+revision)*9172.64
    cells[i] = (n-Math.floor(n))*255
  }
  return cells
}

/** Exercise both endpoints locally so scrolling also works with workers disabled. */
export function tunnel<R>(stage: Inputs<R>) {
  const plan = new FieldPlan(size, side, 8)
  const sender = new Residency<number>()
  const tiles = new Map<number, Uint8Array>()
  const exchange = new Exchange<number>()
  const field = stage.texture({ size: side, format: 'rgba8unorm' })
  let front = new Uint8Array(side*side*4)
  let revision = -1, tone = -1
  let first = 0
  stage.prepare = (values, time) => {
    const distance = 62*values[8]+time*2.41
    const seam = Math.round(100*values[9])
    const eye = Math.floor(distance)
    const glow = Math.round(100*values[11])
    const origin = plan.follow([0,0,eye], revision !== seam || tone !== glow)
    values[12] = distance
    if (origin) {
      const covered: Tile[] = []
      const [ox,,oz] = origin
      for (let z = Math.floor(oz/size); z*size < oz+side; z++) {
        for (let x = Math.floor(ox/size); x*size < ox+side; x++) covered.push({ x, z, revision: seam })
      }
      if (plan.changed([{ cell: [0,0,eye], tone: glow }], covered)) {
        const packet = sender.prepare(covered, tile => id(tile.x,tile.z), rock)
        applyResidency(tiles, packet.keep, packet.entries)
        const read = columnWindow(size, { x: origin[0], z: origin[2], width: side },
          (x,z) => tiles.get(id(x,z)), (tile,x,_,z) => tile?.[x+size*z] ?? 0)
        const job = exchange.begin(front,origin[2])
        for (let j=0;j<side*side;j++) {
          const x = origin[0]+j%side, z = origin[2]+Math.floor(j/side)
          const value = read(x,0,z)
          job.pixels[4*j] = value
          job.pixels[4*j+1] = value*3 % 256
          job.pixels[4*j+2] = Math.max(0, 2.55*glow - Math.hypot(x,z-eye)*9)
          job.pixels[4*j+3] = 255
        }
        first = exchange.finish(job.id,job.pixels,front)!
        front = job.pixels
        field.update(front)
      }
      revision = seam
      tone = glow
    }
    values[13] = distance - first
  }
  return field.view
}

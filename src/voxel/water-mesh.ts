import type { BlockFaces } from './block-faces.js'
import type { CubeFace, SurfaceBuffer } from './surfaces.js'
import type { WaterVertices } from './water-vertices.js'

export interface WaterSection {
  base: number
  waterline: number
  swell?: (x: number, z: number) => number
}

/** Keep depth, current and wave weights in the same vertex order as the section mesh. */
export class WaterMesh {
  private readonly depths: number[] = []
  private readonly flows: number[] = []
  private readonly swell: number[] = []
  private readonly shape = { heights: [0, 0, 0, 0], center: undefined as number | undefined }
  private sea = true

  constructor(private readonly target: SurfaceBuffer, private readonly faces: BlockFaces,
    private readonly vertices: Pick<WaterVertices, 'at'>, private readonly section: WaterSection) {}

  get onlySeaTops() { return this.sea }

  /** Use world Y. A supported side step marks the third current channel with -1. */
  append(face: CubeFace, x: number, y: number, z: number, tile: number, height: number, step = false) {
    const { base, waterline, swell } = this.section
    const dy = face.normal[1]
    if (!dy && !this.hasWall(face, x, y, z)) return
    this.shape.center = undefined
    if (dy !== 1 || y !== waterline) this.sea = false
    for (let i = 0; i < 4; i++) {
      const [vx, vy, vz] = face.vertices[i]
      const surface = this.vertices.at(x + vx, y, z + vz)
      this.shape.heights[vx + 2 * vz] = surface.height
      if (dy > 0 && surface.height === 0) this.shape.center = height
      const lower = !dy && !vy ? this.vertices.at(x + vx, y - 1, z + vz) : undefined
      const optics = lower?.height === 1 ? lower : surface
      this.depths.push(optics.depth)
      this.flows.push(optics.flow[0], optics.flow[1], step && !dy ? -1 : optics.flow[2])
      this.swell.push(vy && y === waterline && surface.height === 1 ? swell?.(x + vx, z + vz) ?? 0 : 0)
    }
    if (this.shape.center !== undefined) this.addCenter()
    this.faces.append(this.target, face, x, y - base, z, tile, this.shape)
  }

  private hasWall(face: CubeFace, x: number, y: number, z: number) {
    for (const [vx, vy, vz] of face.vertices) {
      if (vy && this.vertices.at(x + vx, y, z + vz).height) return true
    }
    return false
  }

  private addCenter() {
    this.sea = false
    const { depths, flows } = this
    const i = depths.length - 4, end = flows.length
    depths.push((depths[i] + depths[i + 1] + depths[i + 2] + depths[i + 3]) / 4)
    for (let j = end - 12; j < end - 9; j++) flows.push((flows[j] + flows[j + 3] + flows[j + 6] + flows[j + 9]) / 4)
    this.swell.push(0)
  }

  pack() {
    const mesh = this.target.pack()
    if (!mesh) return
    return { ...mesh, depth: new Float32Array(this.depths), flow: new Float32Array(this.flows),
      swell: new Uint8Array(this.swell) }
  }
}

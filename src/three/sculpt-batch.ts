import { boxUvs } from '../geometry/box-uvs.js'
import { surfaceCavity } from '../geometry/cavity.js'
import { loftContours } from '../geometry/loft-contours.js'
import { sculpt, type SculptSurface, type SculptTemplate } from '../geometry/sculpt.js'
import type { Point3 } from '../frustum.js'
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, Mesh, type Material } from 'three'

export type PixelColor = number | Color

let cube: BufferGeometry | undefined
const surface = (): SculptSurface => ({ positions: [], normals: [], colors: [], cavity: [] })

/** Collect colored parts with box UVs and a cavity channel into one group per used material. */
export class SculptBatch<Finish extends string, M extends Material> {
  private readonly surfaces: Record<Finish, SculptSurface>

  constructor(private readonly finishes: readonly Finish[], private readonly material: (finish: Finish) => M,
    private readonly base: Finish, private readonly plateFinish: Finish = base) {
    const keys = new Set(finishes)
    if (keys.size !== finishes.length || !keys.has(base) || !keys.has(plateFinish)) {
      throw new RangeError('Expected unique finishes including the defaults.')
    }
    this.surfaces = Object.fromEntries(finishes.map(finish => [finish, surface()])) as Record<Finish, SculptSurface>
  }

  /** Fit a mesh template to a joint and shade its faces with the chosen dye colors. */
  sculpt(template: SculptTemplate, offset: Point3, scale: Point3, swatches: readonly PixelColor[],
    finish: Finish = this.base, smooth = false, blendSwatches = false) {
    sculpt(template, swatches.map(color => new Color(color)), {
      offset, scale, blendSwatches, cavity: smooth ? surfaceCavity : undefined,
    }, this.surfaces[finish])
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, hex: PixelColor, finish: Finish = this.base) {
    const { positions, normals, colors } = this.surfaces[finish]
    const { r, g, b } = new Color(hex)
    cube ??= new BoxGeometry().toNonIndexed()
    const cubePositions = cube.getAttribute('position')
    const cubeNormals = cube.getAttribute('normal')
    for (let i = 0; i < cubePositions.count; i++) {
      positions.push(x + w * cubePositions.getX(i), y + h * cubePositions.getY(i), z + d * cubePositions.getZ(i))
      normals.push(cubeNormals.getX(i), cubeNormals.getY(i), cubeNormals.getZ(i))
      colors.push(r, g, b)
    }
  }

  pixel(x: number, y: number, z: number, w: number, h: number, hex: PixelColor, side = 1, finish: Finish = this.base) {
    const { positions, normals, colors } = this.surfaces[finish]
    const { r, g, b } = new Color(hex)
    const left = x - side * w / 2, right = x + side * w / 2, low = y - h / 2, high = y + h / 2
    positions.push(left, low, z, right, low, z, right, high, z, left, low, z, right, high, z, left, high, z)
    for (let i = 0; i < 6; i++) {
      normals.push(0, 0, side)
      colors.push(r, g, b)
    }
  }

  /** Join convex XY sections, ordered counterclockwise and from back to front. */
  plate(sections: readonly (readonly Point3[])[], hex: PixelColor, finish: Finish = this.plateFinish) {
    this.sculpt(loftContours(sections), [0, 0, 0], [1, 1, 1], [hex], finish)
  }

  /** Each call creates an independent geometry. The caller retains ownership of its materials. */
  mesh() {
    const used = this.finishes.filter(finish => this.surfaces[finish].positions.length)
    const positions = used.flatMap(finish => this.surfaces[finish].positions)
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new Float32BufferAttribute(used.flatMap(finish => this.surfaces[finish].normals), 3))
    geometry.setAttribute('color', new Float32BufferAttribute(used.flatMap(finish => this.surfaces[finish].colors), 3))
    geometry.setAttribute('uv', new BufferAttribute(boxUvs(positions), 2))
    geometry.setAttribute('paintCavity', new Float32BufferAttribute(used.flatMap(finish => {
      const { positions, cavity } = this.surfaces[finish]
      return cavity.concat(new Array(positions.length / 3 - cavity.length).fill(0))
    }), 1))
    if (used.length <= 1) return new Mesh(geometry, this.material(used[0] ?? this.base))
    let start = 0
    for (const [index, finish] of used.entries()) {
      const count = this.surfaces[finish].positions.length / 3
      geometry.addGroup(start, count, index)
      start += count
    }
    return new Mesh(geometry, used.map(this.material))
  }
}

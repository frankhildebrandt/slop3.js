import { BufferGeometry, Float32BufferAttribute } from 'three'

type Polygon = number[][]

/** Transform XYZ-first triangles with linear attributes. Fan-triangulate convex results. The caller owns both geometries. */
export function reshapeGeometry(source: BufferGeometry, cut: (triangle: Polygon) => Polygon[]) {
  const result = new BufferGeometry()
  const { position, ...other } = source.attributes
  if (position?.itemSize !== 3 || other.skinIndex || Object.keys(source.morphAttributes).length) {
    throw new RangeError('Expected static geometry with XYZ positions and linear attributes.')
  }
  const fields = Object.entries({ position, ...other }).map(([name, attribute]) => ({ name, attribute, data: [] as number[] }))
  const size = fields.reduce((sum, field) => sum + field.attribute.itemSize, 0)
  if (fields.some(field => field.attribute.count !== position.count)) throw new RangeError('Inconsistent attribute counts.')
  const count = source.index?.count ?? position.count
  const groups = source.groups.length ? source.groups : [{ start: 0, count, materialIndex: 0 }]
  const read = (offset: number) => {
    const index = source.index?.getX(offset) ?? offset
    if (!Number.isInteger(index) || index < 0 || index >= position.count) throw new RangeError('Invalid triangle index.')
    const vertex = new Array<number>(size)
    let cursor = 0
    for (const { attribute } of fields) {
      for (let k = 0; k < attribute.itemSize; k++) vertex[cursor++] = attribute.getComponent(index, k)
    }
    return vertex
  }
  const write = (vertex: number[]) => {
    if (vertex.length !== size) throw new RangeError('Expected all vertex channels in the result.')
    let offset = 0
    for (const { attribute, data } of fields) {
      for (let k = 0; k < attribute.itemSize; k++) data.push(vertex[offset++])
    }
  }
  for (const group of groups) {
    if (!Number.isInteger(group.start) || !Number.isInteger(group.count) || group.start < 0 || group.count < 0
      || group.count % 3 || group.start + group.count > count) {
      throw new RangeError('Expected complete triangles inside each group.')
    }
    const start = fields[0].data.length / 3
    for (let i = group.start; i < group.start + group.count; i += 3) {
      for (const face of cut([read(i), read(i + 1), read(i + 2)])) {
        for (let k = 1; k < face.length - 1; k++) {
          write(face[0])
          write(face[k])
          write(face[k + 1])
        }
      }
    }
    if (source.groups.length) result.addGroup(start, fields[0].data.length / 3 - start, group.materialIndex)
  }
  for (const { name, attribute, data } of fields) result.setAttribute(name, new Float32BufferAttribute(data, attribute.itemSize))
  return result
}

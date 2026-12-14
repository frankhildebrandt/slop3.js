import { Color, InstancedMesh, Matrix4, Sphere, type BufferGeometry, type Material } from 'three'
import { treeStride } from '../terrain/grove.js'

interface Anchor { rootDepth: number, hub: number }

/** The vertical column covers a sheared tree if its spare radius also contains the horizontal extent. */
function widthLimit(model: BufferGeometry) {
  if (!model.boundingSphere) model.computeBoundingSphere()
  if (!model.boundingBox) model.computeBoundingBox()
  const { center, radius } = model.boundingSphere!
  const { min, max } = model.boundingBox!
  const vertical = Math.max(max.y - center.y, center.y - min.y)
  return radius > 0 ? 1 - vertical / radius : 0
}

/** Apply packed grove rows to a shared unit-height model. Root depth is world-space, hub is local Y. */
export function treeInstances<G extends BufferGeometry, M extends Material>(model: G, material: M, rows: Float32Array,
  { rootDepth, hub }: Anchor) {
  if (rows.length % treeStride || !Number.isFinite(rootDepth) || rootDepth < 0 || !(hub > 0 && hub <= 1)) {
    throw new RangeError('Expected complete tree rows, nonnegative root depth and a hub in (0, 1].')
  }
  const mesh = new InstancedMesh(model, material, rows.length / treeStride)
  const matrix = new Matrix4(), tint = new Color()
  const limit = widthLimit(model)
  let useBox = false
  for (let i = 0; i < mesh.count; i++) {
    const row = i * treeStride
    const x = rows[row], y = rows[row + 1], z = rows[row + 2]
    const height = rows[row + 3], width = rows[row + 4], brightness = rows[row + 5]
    const leanX = rows[row + 6], leanZ = rows[row + 7]
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(brightness) ||
        !Number.isFinite(leanX) || !Number.isFinite(leanZ) || !Number.isFinite(height) || !Number.isFinite(width)) {
      throw new RangeError('Expected finite instance data.')
    }
    const root = rootDepth / height
    if (height <= 0 || width <= 0 || root >= hub) {
      throw new RangeError('Expected positive dimensions with the hub above ground.')
    }
    if ((leanX || leanZ) && width >= height * limit) useBox = true
    const shearX = leanX / (hub - root), shearZ = leanZ / (hub - root)
    mesh.setMatrixAt(i, matrix.set(width, shearX, 0, x - root * shearX, 0, height, 0, y,
      0, shearZ, width, z - root * shearZ, 0, 0, 0, 1))
    mesh.setColorAt(i, tint.setRGB(brightness, brightness, brightness))
  }
  if (useBox) {
    mesh.computeBoundingBox()
    mesh.boundingSphere = mesh.boundingBox!.getBoundingSphere(new Sphere())
  } else mesh.computeBoundingSphere()
  return mesh
}

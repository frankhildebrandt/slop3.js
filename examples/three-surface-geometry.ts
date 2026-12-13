import { SurfaceGeometry } from 'slop3.js/three/surface-geometry'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { Mesh, MeshBasicMaterial } from 'three'

/** Add the returned mesh to your scene. Dispose its geometry and material when removing it. */
export function shadedStep() {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, .5, 1]], () => 0)
  const geometry = new SurfaceGeometry(buffer.pack()!)
  return new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true }))
}

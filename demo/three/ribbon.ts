import { MeshBasicMaterial, SkinnedMesh, Vector3 } from 'three'
import { ribbon } from '../../examples/three-skin-geometry.js'
import { rig } from '../../examples/three-skeleton.js'
import { path, type Point } from '../drawing.js'

export function strip(softness: number) {
  const mesh = new SkinnedMesh(ribbon(softness), new MeshBasicMaterial())
  const { bones, dispose } = rig(mesh)
  return {
    mesh, bones,
    dispose() {
      mesh.geometry.dispose()
      mesh.material.dispose()
      dispose()
    },
  }
}

/** Project the deformed vertices with the same bone weights used by the renderer. */
export function drawStrip(ctx: CanvasRenderingContext2D, { mesh, bones }: ReturnType<typeof strip>, bend: number, scale: number) {
  bones[1].rotation.z = bend
  mesh.updateMatrixWorld(true)
  const geometry = mesh.geometry, point = new Vector3()
  const positions: Point[] = []
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    mesh.getVertexPosition(i, point)
    positions.push([point.x * scale, -point.y * scale])
  }
  const index = geometry.index!, weights = geometry.attributes.skinWeight
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2)
    const influence = (weights.getY(a) + weights.getY(b) + weights.getY(c)) / 3
    path(ctx, [positions[a], positions[b], positions[c]])
    ctx.closePath()
    ctx.fillStyle = `hsl(${215 - 182 * influence} 89% 57%)`
    ctx.fill()
    ctx.strokeStyle = '#c3e5ff85'
    ctx.lineWidth = .8
    ctx.stroke()
  }
}

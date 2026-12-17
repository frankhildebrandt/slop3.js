import { BoxCulling } from 'slop3.js/three/box-culling'
import { BoxGeometry, Frustum, Matrix4, Mesh, MeshBasicMaterial, OrthographicCamera } from 'three'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'

/** Look along the Z axis so the camera rectangle and the thin meshes share the same XY plane. */
export default function boxCulling({ canvas, slider, toggle, frame, stats, onDispose }: DemoContext) {
  const offset = slider('Camera Y', -60, 60, 0)
  const height = slider('View height', 80, 220, 180)
  const refine = toggle('Refine with boxes', true)
  const geometry = new BoxGeometry(76, 14, 4)
  const material = new MeshBasicMaterial()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const meshes: Mesh[] = []
  for (let y = -168; y <= 168; y += 28) {
    for (let x = -288; x <= 288; x += 96) {
      const mesh = new Mesh(geometry, material)
      mesh.position.set(x, y, -10)
      mesh.updateMatrixWorld()
      meshes.push(mesh)
    }
  }
  onDispose(() => {
    material.dispose()
    geometry.dispose()
  })

  const camera = new OrthographicCamera(-210, 210, 1, -1, 1, 50)
  const spheres = new Frustum()
  const boxes = new BoxCulling()
  let pass = 0, previous = ''
  frame(() => {
    const state = [offset(), height(), refine(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    pass++
    camera.top = height() / 2
    camera.bottom = -camera.top
    camera.position.y = offset()
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    spheres.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))

    const ctx = drawing(canvas, 770, 440)
    const top = -camera.top - offset()
    ctx.fillStyle = '#2463eb16'
    ctx.fillRect(camera.left, top, 420, height())
    let hits = 0, drawn = 0
    for (const mesh of meshes) {
      const { x, y } = mesh.position
      const hit = spheres.intersectsObject(mesh)
      const visible = hit && (!refine() || boxes.visible(mesh, geometry, camera, pass))
      if (hit) hits++
      if (visible) drawn++
      if (hit && !visible) {
        ctx.beginPath()
        ctx.arc(x, -y, geometry.boundingSphere!.radius, 0, 2 * Math.PI)
        ctx.setLineDash([4, 4])
        ctx.strokeStyle = '#e07739'
        ctx.stroke()
        ctx.setLineDash([])
      }
      ctx.beginPath()
      ctx.roundRect(x - 38, -y - 7, 76, 14, 4)
      ctx.fillStyle = visible ? '#2463eb' : hit ? '#ff903b' : '#c2d1e5'
      ctx.fill()
    }
    ctx.strokeStyle = '#173b82'
    ctx.lineWidth = 2
    ctx.strokeRect(camera.left, top, 420, height())
    stats({ 'Sphere hits': hits, Rejected: hits - drawn, Drawn: drawn })
  }, 'on-demand')
}

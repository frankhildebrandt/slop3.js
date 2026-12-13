import { CameraHistory, jitterProjection } from 'slop3.js/three/temporal-camera'
import { Matrix4, type PerspectiveCamera } from 'three'

/** Create once per viewport. Only sample the old image when valid is true. */
export function temporalView() {
  const history = new CameraHistory()
  const reprojection = new Matrix4()
  let frame = 0
  return {
    draw(camera: PerspectiveCamera, width: number, height: number, render: (valid: boolean, matrix: Matrix4) => void) {
      camera.updateMatrixWorld()
      jitterProjection(camera, width, height, frame++)
      try {
        render(history.update(camera, reprojection), reprojection)
      } catch (error) {
        history.reset()
        throw error
      } finally {
        camera.updateProjectionMatrix()
      }
    },
    reset: () => history.reset(),
  }
}

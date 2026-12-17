import { FrameView } from 'slop3.js/post/frame-view'
import { Color, Vector3, type PerspectiveCamera, type DepthTexture } from 'three'

export function sunPosition(camera: PerspectiveCamera, depth: DepthTexture, angle: number) {
  const view = new FrameView()
  const sun = { color: new Color(), strength: 1, direction: new Vector3(Math.sin(angle), .1, -1).normalize() }
  view.update(camera, depth, depth.image.width, depth.image.height, sun, 0)
  return view.sunScreen
}

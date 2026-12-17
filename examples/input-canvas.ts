import { CanvasControls, isEditableTarget } from 'slop3.js/input/canvas'

export function dragCamera(canvas: HTMLCanvasElement, sensitivity: number) {
  const pose = { x: 0, y: 0 }
  const controls = new CanvasControls(canvas, {
    look(dx, dy) { pose.x += dx * sensitivity; pose.y += dy * sensitivity },
    keyDown(event) { if (!isEditableTarget(event.target) && event.code === 'Home') pose.x = pose.y = 0 },
  })
  return {
    pose,
    activate: () => controls.activate('drag'),
    pause: () => controls.activate(null),
    dispose: () => controls.dispose(),
  }
}

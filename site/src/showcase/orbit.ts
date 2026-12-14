import { Spring } from 'slop3.js/animation/spring'
import { assemblyMotion, explodedSpacing, solidSpacing } from '../../../examples/animation-spring.js'
import type { Pose } from './studio.js'

export function cubePose(spacing: number, blueprint: number): Pose {
  const spread = (spacing - solidSpacing) / (explodedSpacing - solidSpacing)
  return { yaw: .61, pitch: .53, spacing, blueprint, spread: Math.max(0, Math.min(1, spread)),
    height: (1 + 2 * spacing) * 1.81 + .46 }
}

export interface Rotation { x: number, y: number }

/** Drag in screen space, then let the same springs follow keyboard and pointer changes. */
export function orbit(canvas: HTMLCanvasElement, signal: AbortSignal, requestDraw: () => void, rotation: Rotation) {
  const figure = canvas.closest('figure')!
  const spacing = assemblyMotion()
  const blueprint = new Spring()
  const yaw = new Spring(), pitch = new Spring()
  let left = 0, top = 0
  let pointer: number | undefined
  let intro = !rotation.x && !rotation.y
  const readMode = () => figure.querySelector<HTMLInputElement>('input:checked')!.value
  const takeControl = () => { intro = false }
  figure.addEventListener('pointerdown', takeControl, { signal })
  figure.addEventListener('keydown', takeControl, { signal })

  function turn(dx: number, dy: number) {
    rotation.x += dx
    rotation.y = Math.max(-1.67, Math.min(.77, rotation.y + dy))
    requestDraw()
  }

  function reset() {
    rotation.x = rotation.y = 0
    requestDraw()
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    pointer = event.pointerId
    left = event.clientX
    top = event.clientY
  }, { signal })
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return
    turn((left - event.clientX) * .01, (event.clientY - top) * .008)
    left = event.clientX
    top = event.clientY
  }, { signal })
  canvas.addEventListener('lostpointercapture', () => { pointer = undefined }, { signal })
  canvas.addEventListener('dblclick', reset, { signal })
  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': turn(.24, 0); break
      case 'ArrowRight': turn(-.24, 0); break
      case 'ArrowUp': turn(0, .16); break
      case 'ArrowDown': turn(0, -.16); break
      case 'Home': reset(); break
      default: return
    }
    event.preventDefault()
  }, { signal })
  figure.addEventListener('change', requestDraw, { signal })
  figure.querySelector('[data-reset]')!.addEventListener('click', reset, { signal })

  return (time: number, dt: number, staticPose: boolean) => {
    if (staticPose || time > 2.15) intro = false
    const mode = readMode()
    const explode = mode === 'exploded' || (intro && mode === 'assembly' && time > .75)
    const wire = Number(mode === 'blueprint')
    const pose = cubePose(spacing(explode, dt, staticPose),
      staticPose ? blueprint.snap(wire) : blueprint.step(wire, dt, 2, 1))
    const { x, y } = rotation
    pose.yaw += (staticPose ? yaw.snap(x) : yaw.step(x, dt, 5, .9)) + Math.sin(time * .64) * .29
    pose.pitch += (staticPose ? pitch.snap(y) : pitch.step(y, dt, 5, .9)) + Math.sin(time * .91) * .075
    pose.lift = .019 * Math.sin(time * 1.5) - .02
    pose.time = time
    return pose
  }
}

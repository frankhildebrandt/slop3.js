import { expect, test } from 'vitest'
import { CanvasControls, isEditableTarget } from '../src/input/canvas.js'

import { afterEach, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

test('drag stops on lost buttons, deactivation and disposal', () => {
  const events = new EventTarget()
  vi.stubGlobal('document', events)
  vi.stubGlobal('window', events)
  const target = Object.assign(new EventTarget(), { focus() {} })
  const turns: number[][] = []
  const controls = new CanvasControls(target as unknown as HTMLCanvasElement, {
    look: (x, y) => turns.push([x, y]),
  })
  const down = () => target.dispatchEvent(Object.assign(new Event('mousedown'), { button: 0, clientX: 1, clientY: 1 }))
  const move = (buttons = 1) => events.dispatchEvent(Object.assign(new Event('mousemove'), { clientX: 4, clientY: 6, buttons }))
  controls.activate('drag')
  down()
  move()
  move(0)
  move()
  down()
  controls.activate(null)
  move()
  controls.activate('drag')
  controls.dispose()
  down()
  move()
  expect(turns).toEqual([[3, 5]])
  expect(isEditableTarget(null)).toBe(false)
})

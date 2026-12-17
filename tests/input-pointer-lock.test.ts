import { expect, test } from 'vitest'
import { PointerLock } from '../src/input/pointer-lock.js'

import { afterEach, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

test('an acquisition arriving after release cannot capture input', () => {
  const events: string[] = []
  const target = { requestPointerLock() {} }
  const doc = Object.assign(new EventTarget(), {
    pointerLockElement: null as typeof target | null,
    exitPointerLock() { events.push('exit'); doc.pointerLockElement = null },
  })
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', { setTimeout, clearTimeout })
  const lock = new PointerLock(target as unknown as HTMLCanvasElement, {
    locked: () => events.push('locked'), lost: () => events.push('lost'), unavailable: () => events.push('failed'),
  })
  lock.request()
  lock.release()
  doc.pointerLockElement = target
  doc.dispatchEvent(new Event('pointerlockchange'))
  expect(events).toEqual(['exit'])
  lock.dispose()
  doc.dispatchEvent(new Event('pointerlockchange'))
  expect(events).toEqual(['exit'])
})

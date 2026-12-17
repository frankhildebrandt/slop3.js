import { expect, test } from 'vitest'
import { DiffuseSky } from '../src/three/diffuse-sky.js'

import { CubeCamera, Mesh, Scene, Vector3, type WebGLRenderer } from 'three'
import { vi } from 'vitest'

test('skip pending faces when disposed during a read and leave borrowed resources intact', async () => {
  const update = vi.spyOn(CubeCamera.prototype, 'update').mockImplementation(() => {})
  const mesh = new Mesh()
  const dispose = vi.spyOn(mesh.geometry, 'dispose')
  const sky = new DiffuseSky(mesh, { size: 2 })
  const read = vi.fn(async () => {})
  const renderer = { readRenderTargetPixels() {}, readRenderTargetPixelsAsync: read } as unknown as WebGLRenderer
  try {
    new Scene().add(sky.probe)
    expect(sky.probe.visible).toBe(false)
    sky.update(renderer, new Vector3(), 0)
    expect(sky.ready).toBe(true)
    expect(sky.probe.visible).toBe(false)
    sky.probe.visible = sky.ready
    sky.update(renderer, new Vector3(), 1)
    sky.update(renderer, new Vector3(), 2)
    sky.dispose()
    await Promise.resolve()
    expect(read).toHaveBeenCalledTimes(1)
    expect(sky.probe.visible).toBe(false)
    expect(sky.probe.parent).toBeNull()
    expect(dispose).not.toHaveBeenCalled()
  } finally { update.mockRestore() }
})

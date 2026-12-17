import { backdrop, backdropSize } from './backdrop.js'
import { still } from './landscape-art.js'
import { scenes } from '../../../demo/gpu/effects/scenes.js'
import { cube } from './cube.js'
import { families } from './families.js'
import { cubePose } from './orbit.js'
import { studio, type Pose } from './studio.js'
import { finishes } from './textures.js'
import type { Mesh } from './mesh.js'
import { assemblyMotion } from '../../../examples/animation-spring.js'

/** Render the no-script posters through the same pipelines as the interactive views. */
export async function posters() {
  const adapter = await navigator.gpu?.requestAdapter()
  if (!adapter) throw new Error('The artwork export needs a WebGPU adapter.')
  const device = await adapter.requestDevice()
  try {
    device.pushErrorScope('validation')
    const mount = studio(device, finishes(512))
    const output: Record<string, string> = {}

    function render(name: string, width: number, height: number, mesh: Mesh, pose: Pose) {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const view = mount(canvas, mesh)
      view.draw(pose)
      output[name] = canvas.toDataURL('image/webp', .94)
      view.dispose()
    }

    const canvas = document.createElement('canvas')
    canvas.width = backdropSize.width
    canvas.height = backdropSize.height
    const surface = await backdrop(device, canvas)
    surface.draw(0)
    output.backdrop = canvas.toDataURL('image/webp', .84)
    surface.dispose()

    const assembly = cube()
    const spacing = assemblyMotion()
    for (const name of ['assembly', 'exploded', 'blueprint']) {
      const pose = cubePose(spacing(name === 'exploded', 0, true), Number(name === 'blueprint'))
      render(name, 1440, 1368, assembly, pose)
    }
    for (const [name, { build, pose }] of Object.entries(families)) render(name, 650, 494, build(), pose)
    for (const id of Object.keys(scenes)) {
      const { full, portrait, thumb } = await still(device, id)
      output[id] = full
      output['portrait-' + id] = portrait
      output['thumb-' + id] = thumb
    }
    const error = await device.popErrorScope()
    if (error) throw new Error(error.message)
    return output
  } finally {
    device.destroy()
  }
}

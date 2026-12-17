import { projectCubeFaces } from 'slop3.js/three/sky-harmonics'
import { DataUtils, SphericalHarmonics3, Vector3 } from 'three'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'

const size = 12
const display = (value: number) => Math.round(255 * Math.sqrt(Math.max(0, 1 - Math.exp(-value))))

/** Paint the unfolded cube and store the same linear radiance as six RGBA16F faces. */
function sky(ctx: CanvasRenderingContext2D, angle: number, intensity: number) {
  const light = new Vector3(Math.cos(angle), Math.sin(angle), .5).normalize()
  const ray = new Vector3()
  return [[2, 1], [0, 1], [1, 0], [1, 2], [1, 1], [3, 1]].map(([x, y], face) => {
    const pixels = new Uint16Array(size * size * 4)
    for (let i = 0; i < size * size; i++) {
      const col = i % size, row = Math.floor(i / size)
      const u = (col + .5) * 2 / size - 1, v = 1 - (row + .5) * 2 / size
      const directions = [[1, v, -u], [-1, v, u], [u, 1, -v], [u, -1, v], [u, v, 1], [-u, v, -1]]
      ray.fromArray(directions[face]).normalize()
      const sun = intensity * Math.max(0, ray.dot(light)) ** 16
      const blue = .5 + .45 * ray.y
      const rgb = [.025 + sun, .035 + .14 * blue + sun * .46, .06 + .56 * blue + sun * .09]
      pixels.set([...rgb, 1].map(DataUtils.toHalfFloat), 4 * i)
      ctx.fillStyle = 'rgb(' + rgb.map(display).join(' ') + ')'
      ctx.fillRect((x - 2) * 87 + col * 7, (y - 1.5) * 87 + row * 7, 7.5, 7.5)
    }
    return pixels
  })
}

/** A white Lambertian sphere lit exclusively by the nine projected coefficients. */
function sphere(ctx: CanvasRenderingContext2D, probe: SphericalHarmonics3) {
  const { a, e, f } = ctx.getTransform()
  const radius = Math.max(1, Math.round(130 * a))
  const image = ctx.createImageData(2 * radius, 2 * radius)
  const normal = new Vector3(), color = new Vector3()
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const u = (x + .5) / radius - 1, v = 1 - (y + .5) / radius
      const z2 = 1 - u * u - v * v
      if (z2 < 0) continue
      probe.getIrradianceAt(normal.set(u, v, Math.sqrt(z2)), color).divideScalar(Math.PI)
      const i = 4 * (y * image.width + x)
      image.data[i] = display(color.x)
      image.data[i + 1] = display(color.y)
      image.data[i + 2] = display(color.z)
      image.data[i + 3] = Math.min(1, z2 * radius) * 255
    }
  }
  ctx.putImageData(image, Math.round(e) - radius, Math.round(f) - radius)
}

export default function skyHarmonics({ canvas, frame, slider, stats }: DemoContext) {
  const angle = slider('Sun angle (°)', 0, 360, 125)
  const intensity = slider('Sun intensity', 0, 24, 14, .5)
  const probe = new SphericalHarmonics3()
  let previous = ''
  frame(() => {
    const state = [angle(), intensity(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const stacked = canvas.width < canvas.height * 1.25
    const ctx = stacked ? drawing(canvas, 395, 740) : drawing(canvas, 780, 435)
    ctx.translate(stacked ? 0 : -180, stacked ? -152 : 4)
    const faces = sky(ctx, angle() * Math.PI / 180, intensity())
    projectCubeFaces(faces, size, probe)
    ctx.font = stacked ? '600 20px system-ui' : '600 16px system-ui'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#344d74'
    ctx.fillText('Sky cubemap', 0, 166)
    ctx.translate(stacked ? 0 : 373, stacked ? 330 : 0)
    sphere(ctx, probe)
    ctx.fillText('Diffuse light', 0, 166)
    const top = probe.getIrradianceAt(new Vector3(0, 1, 0), new Vector3())
    const luminance = (.2126 * top.x + .7152 * top.y + .0722 * top.z) / Math.PI
    stats({ Texels: faces.length * size * size, Coefficients: probe.coefficients.length, 'Top luminance': luminance })
  }, 'on-demand')
}

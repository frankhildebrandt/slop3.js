import { hashAt, noise } from 'slop3.js/terrain/noise'
import { CanvasTexture, Mesh, MeshBasicMaterial, MeshBasicNodeMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three/webgpu'
import { color, float, mix, normalView, smoothstep, texture, vec3 } from 'three/tsl'
import { haze, oval, type Pen } from '../studies/paint.js'

function painted(width: number, height: number, draw: (ctx: Pen) => void) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  draw(tile.getContext('2d')!)
  const map = new CanvasTexture(tile)
  map.colorSpace = SRGBColorSpace
  return map
}

/** Use periodic longitudes so the storm belts meet at the texture seam. */
function atmosphere(ctx: Pen) {
  const { width, height } = ctx.canvas
  const image = ctx.createImageData(width, height)
  for (let x = 0; x < width; x++) {
    const lon = x * 2 * Math.PI / width
    for (let y = 0; y < height; y++) {
      const t = y / height, stretch = Math.sin(t * Math.PI)
      const u = Math.cos(lon) * stretch, v = Math.sin(lon) * stretch
      const turbulence = noise(u * 7, v * 3 + t * 38, 17) + .38 * noise(u * 12, v * 9 + t * 95, 29)
      const storm = Math.hypot((u + .36) * 1.53, (t - .56) * 12)
      const swirl = Math.exp(-storm * storm * 4) * Math.sin(storm * 15 + turbulence * 2)
      const lat = t + .008 * turbulence + .013 * u + .021 * swirl
      const band = .55 * noise(u * .4, lat * 23, 3) + .25 * noise(v * 1.6, lat * 104, 7)
        + .2 * noise(v * 3, lat * 316, 29)
      const light = (band - .4) * 1.83 + turbulence * .16 + .17 * swirl
      const polar = Math.max(0, Math.abs(t - .5) - .22) * 3
      const i = (y * width + x) * 4
      image.data[i] = 192 + light * 142 - 145 * polar
      image.data[i + 1] = 96 + light * 193 - 35 * polar
      image.data[i + 2] = 62 + light * 176 + 27 * polar
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
}

function nebula(ctx: Pen) {
  ctx.fillStyle = '#04071c'
  ctx.fillRect(0, 0, 1536, 1024)
  for (let i = 0; i < 175; i++) {
    const x = 1536 * hashAt(i, 0, 0, 14)
    const y = 744 - x * .29 + 225 * (hashAt(i, 1, 0, 13) - .5)
    haze(ctx, [x, y], 120 + 220 * hashAt(i, 0, 0, 5), x < 820 ? '#9a4f8d13' : '#1c6bda16')
  }
  haze(ctx, [666, 423], 284, '#ffb36367')
  for (let i = 0; i < 3200; i++) {
    const x = 1536 * hashAt(i, 0, 0, 61), y = 1024 * hashAt(0, i, 0, 76)
    const r = .5 + 1.94 * hashAt(0, 0, i, 52) ** 11
    if (r > 2.1) haze(ctx, [x, y], r * 5, '#acc8fb59')
    oval(ctx, [x, y], r, r, r > 2 ? '#f5ffff' : '#d7e5ff86')
  }
}

export function gasGiant() {
  const map = painted(768, 384, atmosphere)
  const stars = painted(1536, 1024, nebula)
  const sky = new Mesh(new PlaneGeometry(12, 8), new MeshBasicMaterial({ map: stars }))
  sky.position.z = -5
  const material = new MeshBasicNodeMaterial()
  const sun = normalView.dot(vec3(-.84, .42, .34))
  const light = smoothstep(-.2, .54, sun)
  const glow = float(1).sub(normalView.z.clamp()).pow(4)
  const day = texture(map).rgb.mul(sun.max(0).add(.52))
  const shade = mix(color(0x17153a), day, light)
  const rim = mix(color(0x6949cc), color(0xffe6b3), light)
  material.colorNode = shade.add(rim.mul(glow))
  const planet = new Mesh(new SphereGeometry(1.25, 112, 64).rotateX(Math.PI / 2), material)
  planet.scale.z = .95
  return { planet, sky, dispose() { map.dispose(); stars.dispose() } }
}

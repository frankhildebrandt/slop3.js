import { bakeMaterial } from 'slop3.js/materials'
import { marble, water } from 'slop3.js/materials/presets'
import { detailTextures } from 'slop3.js/three/detail-textures'
import {
  CanvasTexture, Color, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, SRGBColorSpace,
} from 'three'

/** One shared tile per finish. Only the pigment samples need an sRGB conversion. */
function tile(source: ReturnType<typeof marble>, repeats: number, normalStrength: number) {
  const size = 128
  const pixels = bakeMaterial(source, { width: size, maps: ['color', 'normal'], normalStrength })
  const { map, normalMap } = detailTextures({ width: size, height: size, density: 1, ...pixels })
  map.colorSpace = SRGBColorSpace
  for (const texture of [map, normalMap]) texture.repeat.y = repeats
  return { map, normalMap }
}

export function paintCourt() {
  const rock = tile(marble({ seed: 13, dark: [24, 32, 54], light: [153, 183, 197] }), 1, 1.6)
  const pool = tile(water({ seed: 42, dark: [3, 21, 54], light: [42, 137, 159] }), 9, .19)
  return {
    stone: new MeshLambertMaterial({ color: 0x7a86ac, ...rock }),
    glaze: new MeshStandardMaterial({ color: 0x2d8197, ...rock, roughness: .27, metalness: .16 }),
    floor: new MeshStandardMaterial({ ...pool, roughness: .24, metalness: .28 }),
    brass: new MeshStandardMaterial({ color: 0xffb358, metalness: .43, roughness: .24 }),
    bronze: new MeshStandardMaterial({ color: 0xb45c2b, metalness: .52, roughness: .34 }),
    fire: new MeshBasicMaterial({ color: new Color(5.4, 1.66, .32) }),
    ice: new MeshBasicMaterial({ color: new Color(.16, 2.45, 3.6) }),
  }
}

export type Finishes = ReturnType<typeof paintCourt>

/** A continuous dusk panorama on the sky mesh, also visible to the reflection cameras. */
export function dusk() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 768
  const ctx = canvas.getContext('2d')!
  const sky = ctx.createLinearGradient(0, 0, 0, 420)
  for (const [height, tint] of [[0, '#060e32'], [.52, '#12305d'], [.72, '#5d72a6'],
    [.841, '#ff926b'], [.92, '#ffdb8f'], [1, '#573f69']] as const) sky.addColorStop(height, tint)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  let seed = 134
  const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 1600; i++) {
    const radius = noise() ** 3 * 1.4
    ctx.fillStyle = '#fff6db93'
    ctx.fillRect(noise() * canvas.width, 40 + noise() * 275, radius, radius)
  }
  for (const [band, hue] of ['#ad5369', '#673b61', '#343355', '#102444'].entries()) {
    ctx.fillStyle = hue
    ctx.beginPath()
    for (let x = 0; x <= canvas.width; x++) {
      const t = 2 * Math.PI * x / canvas.width
      const ridge = 15 * Math.sin(t * 11 + band) + 8 * Math.cos(t * 23 - band) + 4 * Math.sin(57 * t)
      ctx.lineTo(x, 355 + band * 12 + ridge + 3 * noise())
    }
    ctx.lineTo(canvas.width, canvas.height)
    ctx.lineTo(0, canvas.height)
    ctx.fill()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

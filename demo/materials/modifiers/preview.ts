import { image } from '../preview.js'
import type { BakedMaps } from './bake.worker.js'
import { sphere } from '../sphere.js'

export const width = 384

/** Keep single-channel values linear when displaying and exporting grayscale maps. */
function grayscale(values: Uint8ClampedArray) {
  const rgba = new Uint8ClampedArray(values.length * 4)
  for (let i = 0; i < values.length; i++) {
    rgba[4 * i] = rgba[4 * i + 1] = rgba[4 * i + 2] = values[i]
    rgba[4 * i + 3] = 255
  }
  return image(rgba)
}

function tiled(tile: HTMLCanvasElement) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = tile.width * 2
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return canvas
}

export function preview(maps: BakedMaps, angle: number) {
  const color = image(maps.color)
  const views = {
    Sphere: sphere(maps, angle), Tiled: tiled(color), Color: color,
    Height: grayscale(maps.height), Normal: image(maps.normal), ORM: image(maps.orm),
    Roughness: grayscale(maps.roughness), Metalness: grayscale(maps.metalness),
    Occlusion: grayscale(maps.occlusion), Alpha: grayscale(maps.alpha), Emissive: image(maps.emissive),
  }
  return { views, rotate(angle: number) { views.Sphere = sphere(maps, angle) } }
}

type Views = ReturnType<typeof preview>['views']
export type View = keyof Views

/** Redraw small previews only after a bake, keeping rotation and resize independent. */
export function outputs(select: (view: View) => void) {
  const group = document.createElement('div')
  group.className = 'texture-outputs'
  const channels = document.createElement('select')
  channels.setAttribute('aria-label', 'Preview map')
  const maps: View[] = ['Color', 'Height', 'Normal', 'ORM', 'Roughness', 'Metalness', 'Occlusion', 'Alpha', 'Emissive']
  channels.add(new Option('All maps', ''))
  channels.options[0].disabled = true
  for (const key of maps) channels.add(new Option(key))
  channels.value = ''
  channels.onchange = () => choose(channels.value as View)
  const shortcuts: View[] = ['Sphere', 'Tiled', 'Color', 'Height', 'Normal', 'ORM']
  const tiles = shortcuts.map(key => {
    const button = document.createElement('button')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 96
    button.append(canvas, key)
    button.onclick = () => choose(key)
    group.append(button)
    return { key, button, canvas }
  })
  function choose(view: View) {
    for (const tile of tiles) tile.button.setAttribute('aria-pressed', String(tile.key === view))
    channels.value = maps.includes(view) ? view : ''
    select(view)
  }
  choose('Sphere')
  function refresh(views: Views) {
    for (const { key, canvas } of tiles) {
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, 96, 96)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(views[key], 0, 0, 96, 96)
    }
  }
  return { channels, group, refresh }
}

export function draw(canvas: HTMLCanvasElement, views: Views, active: View) {
  const ctx = canvas.getContext('2d')!
  const scale = canvas.width / (canvas.clientWidth || canvas.width)
  const w = canvas.width / scale, h = canvas.height / scale
  const size = Math.max(1, Math.min(w * .85, (h - (w < 440 ? 154 : 194)) / 1.1))
  ctx.reset()
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2 - (w < 440 ? 20 : 31) * scale)
  if (active === 'Sphere') {
    ctx.save()
    ctx.translate(0, size * .54)
    ctx.scale(1, .11)
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, size * .42)
    shade.addColorStop(0, '#0c274a57')
    shade.addColorStop(1, '#1b385500')
    ctx.fillStyle = shade
    ctx.fillRect(-size / 2, -size / 2, size, size)
    ctx.restore()
  } else {
    ctx.beginPath()
    ctx.roundRect(-size / 2, -size / 2, size, size, 8)
    ctx.clip()
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(views[active], -size / 2, -size / 2, size, size)
}

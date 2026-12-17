import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace } from 'three'

/** Draw a caller-supplied canvas above its bottom center using world units per pixel. */
export function canvasSprite(canvas: HTMLCanvasElement, scale: number, depthWrite = true) {
  if (!(scale > 0 && Number.isFinite(scale))) throw new RangeError('Expected positive world units per pixel.')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  const sprite = new Sprite(new SpriteMaterial({ map: texture, transparent: true, alphaTest: 0.01, depthWrite, toneMapped: false }))
  sprite.center.set(.5, 0)
  sprite.scale.set(canvas.width * scale, canvas.height * scale, 1)
  return sprite
}

/** Release the texture and material of a label sprite. */
export function disposeLabel(sprite: Sprite) {
  sprite.material.map?.dispose()
  sprite.material.dispose()
}

/** Break `text` into lines that fit `width` pixels with the context's current font. */
export function wrapText(context: Pick<CanvasRenderingContext2D, 'measureText'>, text: string, width: number) {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const line = lines.length ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length && context.measureText(line).width <= width) lines[lines.length - 1] = line
    else lines.push(word)
  }
  return lines
}

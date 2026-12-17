import assert from 'node:assert/strict'

/** Count actual starts. Keep Chromium muted and let Web Audio perform decoding and scheduling. */
export function observeAudio() {
  window.voices = 0
  for (const [object, method] of [[AudioBufferSourceNode, 'start'], [OscillatorNode, 'start'], [HTMLMediaElement, 'play']]) {
    const original = object.prototype[method]
    object.prototype[method] = function (...args) {
      window.voices++
      return original.apply(this, args)
    }
  }
}

export async function playClip(page) {
  assert.equal(await page.evaluate(() => window.voices), 0, 'No sound before user activation')
  const listen = page.getByRole('button', { name: 'Listen', exact: true })
  await listen.click()
  await page.waitForFunction(() => window.voices > 0)
  await page.getByRole('button', { name: 'Stop', exact: true }).click()
  await listen.waitFor()
}

export async function dragCamera(page, canvas) {
  await canvas.scrollIntoViewIfNeeded()
  const area = await canvas.boundingBox()
  const pixels = () => canvas.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return el.toDataURL()
  })
  const before = await pixels()
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width / 3, area.y + area.height * .6, { steps: 4 })
  await page.mouse.up()
  assert.ok(before !== await pixels(), 'Camera drag should move the marker')
  await page.keyboard.press('Home')
  assert.ok(before === await pixels(), 'Home restores the camera origin')
}

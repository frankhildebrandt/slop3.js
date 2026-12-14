import assert from 'node:assert/strict'
import catalog from '../../agents.json' with { type: 'json' }

/** Capture in the first draw's microtask, before the browser presents and clears the canvas. */
export async function demoPosters(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1080 }, reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const capture = new MutationObserver(() => {
      const canvas = document.querySelector('#viewport[data-ready] canvas')
      if (canvas) {
        window.poster = canvas.toDataURL('image/webp', .92)
        capture.disconnect()
      }
    })
    capture.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ready'] })
  })
  const output = new Map()
  for (const entry of catalog.modules) {
    if (!entry.requires.includes('WebGPU device') && !entry.requires.includes('WebGL 2 context')) continue
    const id = entry.import.slice('slop3.js/'.length)
    await page.goto(url + 'snippets/' + id + '/')
    const result = await page.waitForFunction(() => {
      if (document.querySelector('#viewport[data-failed]')) throw new Error(document.querySelector('#message').textContent)
      return window.poster
    }, null, { timeout: 20000 })
    const pixels = Buffer.from((await result.jsonValue()).split(',')[1], 'base64')
    assert.ok(pixels.length > 1000, 'Empty poster for ' + id)
    output.set('demos/' + id.replaceAll('/', '-') + '.webp', pixels)
    console.log('Captured', id)
  }
  await page.close()
  return output
}

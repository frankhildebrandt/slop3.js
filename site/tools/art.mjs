import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { demoPosters } from './demo-posters.mjs'
import { withBrowser } from './browser.mjs'

/** Compose the social card with the actual brand, type and new studio render. */
async function socialCard(page, { assembly, backdrop }) {
  await page.addStyleTag({ content: `
    :root { --pad: 72px }
    header, footer, .actions, .install, .release, [data-renderer], .tools, fieldset, figure .source,
    .scene img:not(.assembly), .scene canvas, .backdrop canvas, main > :not(.hero) { display: none !important }
    .hero, .hero .wrap { height: 630px !important; border: 0 !important }
    .hero .intro, .hero figure { padding: 0 !important }
    .intro .brand { font-size: 36px !important; gap: 13px !important }
    .intro .brand img { height: 48px !important; width: 46px !important }
    .hero h1 { font-size: 94px !important; margin-block: 54px 48px !important }
    .hero p { font-size: 24px !important; font-weight: 470 !important; letter-spacing: -.025em !important }
    .hero .scene { height: 540px !important }
    .backdrop img, .scene .assembly { visibility: visible !important }
    .scene .guides { inset-inline: -12px !important }
  ` })
  await page.evaluate(async ({ assembly, backdrop }) => {
    document.querySelector('.intro').prepend(document.querySelector('header .brand'))
    document.querySelector('.hero p').textContent = 'TypeScript  ·  WebGPU  ·  WebGL 2  ·  Three.js'
    const image = document.querySelector('.scene .assembly')
    const background = document.querySelector('.backdrop img')
    image.src = assembly
    background.src = backdrop
    await Promise.all([image.decode(), background.decode(), document.fonts.ready])
  }, { assembly, backdrop })
  return page.screenshot()
}

const images = await withBrowser('dev', async (browser, url) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  const posters = await page.evaluate(async () => {
    const { posters } = await import('./src/showcase/posters.ts')
    return posters()
  })
  const images = new Map()
  for (const [name, src] of Object.entries(posters)) {
    assert.match(src, /^data:image\/webp;base64,/)
    const pixels = Buffer.from(src.split(',')[1], 'base64')
    assert.ok(pixels.length > 2000, 'Empty render for ' + name)
    images.set(name + '.webp', pixels)
  }
  images.set('social.png', await socialCard(page, posters))
  await page.close()
  return new Map([...images, ...await demoPosters(browser, url)])
})

await mkdir(new URL('../public/art/demos/', import.meta.url), { recursive: true })
for (const [file, data] of images) {
  await writeFile(new URL('../public/art/' + file, import.meta.url), data)
  console.log('Rendered', file, data.length, 'bytes')
}

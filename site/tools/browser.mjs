import { dev, preview } from 'astro'
import { chromium } from 'playwright'
import config from '../astro.config.mjs'

/** Run a local WebGPU check or export with an isolated Astro port and no external services. */
export async function withBrowser(mode, run) {
  const serve = mode === 'dev' ? dev : preview
  const server = await serve({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } })
  try {
    const port = server.address?.port ?? server.port
    const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] })
    try {
      return await run(browser, `http://127.0.0.1:${port}${config.base}/`)
    } finally {
      await browser.close()
    }
  } finally {
    await server.stop()
  }
}

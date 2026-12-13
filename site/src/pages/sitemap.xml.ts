import type { APIContext } from 'astro'
import { modules } from '../catalog.js'
import { href, link } from '../links.js'

export function GET({ site }: APIContext) {
  const paths = [href(), link.modules, link.agents, ...modules.map(entry => link.snippet(entry.id))]
  const urls = paths.map(path => `<url><loc>${new URL(path, site)}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } })
}

import project from '../../../LICENSE?raw'
import three from '../../../node_modules/three/LICENSE?raw'
import geist from '@fontsource-variable/geist/LICENSE?raw'
import mono from '@fontsource-variable/geist-mono/LICENSE?raw'

export function GET() {
  const licenses = ['slop3.js', project, 'Three.js', three, 'Geist', geist, 'Geist Mono', mono]
  return new Response(licenses.join('\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

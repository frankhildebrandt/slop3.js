import catalog from '../../../agents.json?raw'

export function GET() {
  return new Response(catalog, { headers: { 'Content-Type': 'application/json' } })
}

import { modules } from '../../catalog.js'

export function getStaticPaths() {
  return modules.map(({ recipe, code }) => ({
    params: { file: recipe.example.slice('examples/'.length) }, props: { code },
  }))
}

export function GET({ props }: { props: { code: string } }) {
  return new Response(props.code, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

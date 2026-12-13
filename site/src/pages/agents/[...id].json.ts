import { modules, schemaVersion, type Module } from '../../catalog.js'

export function getStaticPaths() {
  return modules.map(entry => ({ params: { id: entry.id }, props: entry }))
}

/** Match the offline output of slop3 show, including the complete source. */
export function GET({ props }: { props: Module }) {
  return Response.json({ schemaVersion, ...props.recipe, code: props.code })
}

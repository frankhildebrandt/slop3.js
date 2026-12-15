import { FieldPlan } from 'slop3.js/lighting/field-plan'

export function lightWalk(end: number, step: number) {
  const plan = new FieldPlan(step, 16, 8)
  const builds = []
  for (let x = 0; x <= end; x++) {
    const origin = plan.follow([x, 0, 0])
    if (!origin) continue
    const lamp = { cell: [x, 0, 0] as const, tone: 0 }
    if (plan.changed([lamp], [])) builds.push({ x, origin })
  }
  return builds
}

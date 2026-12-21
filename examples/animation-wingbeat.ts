import { wingbeat } from 'slop3.js/animation/wingbeat'

/** Bend a unit wing spar with equal-length links. Each rib points toward the leading edge. */
export function wingSpar(cycles: number, strength = 1) {
  const links = 24
  let x = 0, y = 0, z = 0
  return Array.from({ length: links + 1 }, (_, i) => {
    const { stroke, sweep, twist } = wingbeat(cycles, i / links, strength)
    const c = Math.cos(sweep), s = Math.sin(sweep)
    const reach = Math.cos(stroke), rise = Math.sin(stroke)
    const across = -Math.sin(twist) * rise, along = Math.cos(twist)
    const rib = [across * c - along * s, across * s + along * c, Math.sin(twist) * reach] as const
    const joint = { x, y, z, rib, stroke, sweep, twist }
    x += reach * c / links
    y += reach * s / links
    z += rise / links
    return joint
  })
}

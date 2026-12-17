export interface ClimbInput { forward: number, jump: boolean, descend: boolean }

/** Project free motion onto a ladder. Return undefined when the body lets go. */
export function ladderVelocity([dx, dz]: readonly [number, number], yaw: number, input: ClimbInput,
  east: number, south: number, attached: boolean): [number, number, number] | undefined {
  const toward = east * dx + south * dz
  const looksAtWall = -Math.sin(yaw) * dx - Math.cos(yaw) * dz > .2
  const down = input.descend || (input.forward < 0 && looksAtWall)
  const up = input.jump || (input.forward > 0 && looksAtWall)
  if (toward < -.35 && !down && !input.jump) return
  if (!attached && toward <= .35 && !down && !up) return
  const approach = !down && up ? Math.max(0, toward) : 0
  return [east + (approach - toward) * dx, down ? -2.5 : up ? 3.6 : 0, south + (approach - toward) * dz]
}

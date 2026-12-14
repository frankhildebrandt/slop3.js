const canterShift = [0, 1.2 - Math.PI, 1.2 - Math.PI, 2.4]

/** Y-up, facing -Z. Each set of X rotations is ordered left fore, left hind, right fore, right hind. */
export class Quadruped {
  readonly upper = [0, 0, 0, 0]
  readonly lower = [0, 0, 0, 0]
  /** Vertical displacement for a unit leg length. */
  lift = 0
  pitch = 0

  /** Reuse this pose. Advance stride in radians, blend walk (0), trot (1) and canter (2), fade with weight. */
  sample(stride: number, gait = 0, weight = 1) {
    const trot = Math.min(1, gait), canter = Math.max(0, gait - 1)
    const diagonalLift = (.018 + .026 * trot) * (1 - Math.cos(2 * stride))
    const suspension = .13 * Math.max(0, -Math.cos(stride))
    this.lift = weight * ((1 - canter) * diagonalLift + canter * suspension)
    this.pitch = -.025 * canter * weight * Math.sin(stride)
    for (let i = 0; i < 4; i++) {
      const fore = i % 2 === 0, sidePhase = i >= 2 ? Math.PI : 0
      const hindPhase = fore ? 0 : 1.68 + (Math.PI - 1.68) * trot
      const phase = stride + sidePhase + hindPhase + canterShift[i] * canter
      this.upper[i] = Math.sin(phase) * (.27 + .15 * trot + .06 * canter) * weight
      this.lower[i] = -Math.max(0, Math.cos(phase)) * ((fore ? .38 : .27) + .18 * trot) * weight
    }
    return this
  }
}

import { workBatch } from '../simulation/work.js'
import { cardinalOffsets } from './lattice.js'
import { LiquidPressure, type FluidGrid } from './pressure.js'

export interface LiquidWorld extends FluidGrid {
  compare(a: number, b: number): number
  passable(x: number, y: number, z: number): boolean
  /** Read an integer volume or -1 for a full falling cell. */
  read(x: number, y: number, z: number): number
  feeds?(x: number, y: number, z: number): boolean
  /** Persist this cell, wake affected neighbors and return whether the world changed. */
  write(x: number, y: number, z: number, amount: number, falling: boolean): boolean
}

/** Advance a finite liquid on a sparse active set. Refill sources after transfer. */
export class LiquidFlow {
  private readonly pending = new Set<number>()
  private readonly amounts = new Map<number, number>()
  private readonly falling = new Set<number>()
  private readonly pressure: LiquidPressure
  private timer = 0
  private rotation = 0

  constructor(private readonly world: LiquidWorld, private readonly capacity: number, private readonly tick: number,
    private readonly budget = 512) {
    if (!Number.isSafeInteger(budget) || budget < 1 || !(tick > 0) || !Number.isFinite(tick)) {
      throw new RangeError('Expected positive tick duration and an integer work budget.')
    }
    this.pressure = new LiquidPressure(world, capacity, (x, y, z) => this.pressureLevel(x, y, z))
  }

  wake(x: number, y: number, z: number) {
    for (const [dx, dz] of cardinalOffsets) this.queue(x + dx, y, z + dz)
    this.queue(x, y, z)
    this.queue(x, y - 1, z)
    this.queue(x, y + 1, z)
  }

  advance(dt: number): boolean {
    if (!this.pending.size) {
      this.timer = 0
      return false
    }
    this.timer += Math.min(dt, this.tick)
    if (this.timer + 1e-9 < this.tick) return false
    this.timer = Math.max(0, this.timer - this.tick)
    this.amounts.clear()
    this.falling.clear()
    this.rotation = (this.rotation + 1) % cardinalOffsets.length
    const ready = workBatch(this.budget, this.world.compare, this.pending)
    const outlets = ready.filter(index => this.world.feeds?.(...this.world.coordinates(index)))
    for (const index of outlets) this.amounts.set(index, this.capacity)
    for (const index of ready) {
      this.pending.delete(index)
      this.move(index)
    }
    this.pressure.equalize(ready, this.amounts)
    for (const index of outlets) {
      this.amounts.set(index, this.capacity)
      this.falling.delete(index)
    }
    let changed = false
    for (const [index, amount] of this.amounts) {
      const cell = this.world.coordinates(index)
      const falling = amount === this.capacity && this.falling.has(index)
      if (this.world.write(...cell, amount, falling)) changed = true
    }
    return changed
  }

  private pressureLevel(x: number, y: number, z: number) {
    if (!this.world.passable(x, y, z)) return -1
    const index = this.world.index(x, y, z)
    if (this.falling.has(index)) return -1
    const updated = this.amounts.get(index)
    if (updated !== undefined) return updated
    return this.world.read(x, y, z)
  }

  /** Send the available volume down first, then balance neighboring surfaces. */
  private move(index: number) {
    const [x, y, z] = this.world.coordinates(index)
    if (!this.world.passable(x, y, z)) return
    let available = this.amount(x, y, z)
    if (this.world.read(x, y, z) < 0) this.amounts.set(index, available)
    if (available && this.world.passable(x, y - 1, z)) {
      const lower = this.world.index(x, y - 1, z)
      const volume = this.amount(x, y - 1, z)
      const transfer = Math.min(available, this.capacity - volume)
      if (transfer > 0) {
        this.amounts.set(lower, volume + transfer)
        if (this.world.passable(x, y - 2, z) && this.amount(x, y - 2, z) < this.capacity) {
          this.falling.add(lower)
        }
        this.amounts.set(index, available - transfer)
        return
      }
    }

    for (let offset = 0; offset < cardinalOffsets.length; offset++) {
      const [dx, dz] = cardinalOffsets[(offset + this.rotation) % cardinalOffsets.length]
      const nx = x + dx, nz = z + dz
      if (!available || !this.world.passable(nx, y, nz)) continue
      const volume = this.amount(nx, y, nz)
      const transfer = Math.floor((available - volume) / 2)
      if (transfer <= 0) continue
      this.amounts.set(this.world.index(nx, y, nz), volume + transfer)
      available -= transfer
      this.amounts.set(index, available)
    }
  }

  private amount(x: number, y: number, z: number) {
    const changed = this.amounts.get(this.world.index(x, y, z))
    if (changed !== undefined) return changed
    const stored = this.world.read(x, y, z)
    return stored < 0 ? this.capacity : stored
  }

  private queue(x: number, y: number, z: number) {
    if (this.world.passable(x, y, z)) this.pending.add(this.world.index(x, y, z))
  }
}

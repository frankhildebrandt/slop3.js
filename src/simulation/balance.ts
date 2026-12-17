/** A bounded whole-unit balance. Only successful mutations increment the revision. */
export class Balance {
  private changes = 0

  constructor(readonly capacity: number, private units = 0) {
    if (!Number.isSafeInteger(capacity) || !Number.isSafeInteger(units) || units < 0 || units > capacity) {
      throw new RangeError('Invalid balance or capacity.')
    }
  }

  get balance() { return this.units }
  get revision() { return this.changes }

  credit(amount: number) {
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > this.capacity - this.units) return false
    return this.change(amount)
  }

  debit(amount: number) {
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > this.units) return false
    return this.change(-amount)
  }

  private change(delta: number) {
    this.units += delta
    this.changes++
    return true
  }
}

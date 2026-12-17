import { Balance } from 'slop3.js/simulation/balance'

export function stock(delivery: number, order: number) {
  const store = new Balance(100, 35)
  const accepted = store.credit(delivery)
  const shipped = store.debit(order)
  return { accepted, shipped, remaining: store.balance }
}

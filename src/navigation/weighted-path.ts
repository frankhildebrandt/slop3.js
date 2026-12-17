export interface PathNode<T, Leg = undefined> {
  readonly at: T
  readonly cost: number
  readonly priority: number
  readonly previous?: PathNode<T, Leg>
  readonly leg?: Leg
}

type Offer<T, Leg> = (at: T, cost: number, leg?: Leg) => void

export interface RouteSearch<T, Leg = undefined> {
  key(at: T): string | number
  goal(at: T): boolean
  estimate(at: T): number
  expand(node: PathNode<T, Leg>, offer: Offer<T, Leg>, bestCost: (at: T) => number): void
  attempts: number
  budget?: { remaining: number }
}

/** Search with cumulative edge costs. Pop attempts include stale entries. A successful goal consumes no shared budget. */
export function weightedPath<T, Leg = undefined>(start: T, search: RouteSearch<T, Leg>) {
  const { key, estimate, goal, expand, budget } = search
  const best = new Map([[key(start), 0]])
  const open = new Frontier<PathNode<T, Leg>>()
  const bestCost = (at: T) => best.get(key(at)) ?? Infinity
  open.push({ at: start, cost: 0, priority: estimate(start) })
  for (let i = 0; i < search.attempts && (!budget || budget.remaining > 0); i++) {
    const node = open.pop()
    if (!node) return
    if (node.cost === bestCost(node.at)) {
      if (goal(node.at)) {
        const path: PathNode<T, Leg>[] = []
        for (let step: PathNode<T, Leg> | undefined = node; step; step = step.previous) path.push(step)
        return path.reverse()
      }
      expand(node, (at, cost, leg) => {
        const address = key(at)
        if (cost >= (best.get(address) ?? Infinity)) return
        best.set(address, cost)
        open.push({ at, cost, priority: cost + estimate(at), previous: node, leg })
      }, bestCost)
    }
    if (budget) budget.remaining--
  }
}

class Frontier<T extends { readonly priority: number }> {
  private readonly nodes: T[] = []

  push(node: T) {
    let index = this.nodes.length
    this.nodes.push(node)
    while (index > 0) {
      const parent = (index - 1) >> 1
      if (this.nodes[parent].priority <= node.priority) break
      this.nodes[index] = this.nodes[parent]
      index = parent
    }
    this.nodes[index] = node
  }

  pop(): T | undefined {
    const first = this.nodes[0]
    const last = this.nodes.pop()
    if (!this.nodes.length || !last) return first
    let index = 0
    while (index * 2 + 1 < this.nodes.length) {
      const left = index * 2 + 1, right = left + 1
      const best = right < this.nodes.length && this.nodes[right].priority < this.nodes[left].priority ? right : left
      if (this.nodes[best].priority >= last.priority) break
      this.nodes[index] = this.nodes[best]
      index = best
    }
    this.nodes[index] = last
    return first
  }
}

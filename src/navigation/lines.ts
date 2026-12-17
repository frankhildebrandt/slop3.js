interface Vertex<T> {
  readonly at: T
  readonly links: Set<Vertex<T>>
  readonly visited: Set<Vertex<T>>
}

/** Trace each undirected graph edge once and end a line at every fork. */
export function traceLines<T, Key>(paths: readonly (readonly T[])[], keyOf: (at: T) => Key) {
  const vertices = new Map<Key, Vertex<T>>()
  const vertex = (at: T) => {
    const key = keyOf(at)
    const known = vertices.get(key)
    if (known) return known
    const next: Vertex<T> = { at, links: new Set(), visited: new Set() }
    vertices.set(key, next)
    return next
  }
  for (const path of paths) for (let i = 1; i < path.length; i++) {
    const a = vertex(path[i - 1]), b = vertex(path[i])
    if (a === b) continue
    a.links.add(b)
    b.links.add(a)
  }

  const lines: T[][] = []
  const trace = (start: Vertex<T>) => {
    for (const edge of start.links) {
      if (start.visited.has(edge)) continue
      const line = [start.at]
      let from = start, to = edge
      while (!from.visited.has(to)) {
        from.visited.add(to)
        to.visited.add(from)
        line.push(to.at)
        if (to.links.size !== 2) break
        const onward = [...to.links].find(link => link !== from)!
        from = to
        to = onward
      }
      lines.push(line)
    }
  }
  for (const start of vertices.values()) if (start.links.size !== 2) trace(start)
  for (const start of vertices.values()) trace(start)
  return lines
}

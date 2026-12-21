export interface PageCurl {
  /** Point on the crease in the XY plane. */
  origin: readonly [x: number, y: number]
  /** Direction into the curling side of the sheet, perpendicular to the crease. */
  direction: readonly [x: number, y: number]
  radius: number
}

/**
 * Roll a flat sheet toward +Z, then lay the turned portion parallel to the back.
 * Supply packed XYZ positions and keep the flat input for the next frame.
 * Vertex order, UVs and indices stay unchanged. Refresh normals for lit surfaces.
 */
export function curlPage(flat: Float32Array, { origin, direction, radius }: PageCurl,
  out: Float32Array = new Float32Array(flat.length)) {
  const [ox, oy] = origin
  const length = Math.hypot(...direction)
  if (!(radius > 0 && radius < Infinity && length > 0 && length < Infinity) ||
    !Number.isFinite(ox) || !Number.isFinite(oy)) {
    throw new RangeError('Expected a finite crease, nonzero direction and positive radius.')
  }
  if (flat.length % 3 || out.length !== flat.length) throw new RangeError('Expected matching XYZ triples.')
  const nx = direction[0] / length, ny = direction[1] / length
  for (let i = 0; i < flat.length; i += 3) {
    const x = flat[i], y = flat[i + 1], z = flat[i + 2]
    const distance = Math.max(0, (x - ox) * nx + (y - oy) * ny)
    const angle = Math.min(Math.PI, distance / radius)
    const shift = radius * Math.sin(angle) - Math.max(0, distance - Math.PI * radius) - distance
    out[i] = x + nx * shift
    out[i + 1] = y + ny * shift
    out[i + 2] = z + radius * (1 - Math.cos(angle))
  }
  return out
}

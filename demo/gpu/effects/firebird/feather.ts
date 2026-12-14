type Point = readonly [number, number]

/** Arch a ridged feather along a quadratic curve, with a fine point at each end. */
export function feather(data: number[], code: number, a: Point, b: Point, c: Point, width: number, depth: number) {
  const row = (t: number) => {
    const u = 1-t
    const x = u*u*a[0]+2*u*t*b[0]+t*t*c[0], y = u*u*a[1]+2*u*t*b[1]+t*t*c[1]
    const dx = u*(b[0]-a[0])+t*(c[0]-b[0]), dy = u*(b[1]-a[1])+t*(c[1]-b[1])
    const shape = Math.sin(Math.PI * t) ** .64
    const w = width * (.04+.96*shape) / Math.hypot(dx,dy)
    const z = depth + .073*shape
    return [[x-dy*w,y+dx*w,z,code], [x,y,z+.052*shape,code], [x+dy*w,y-dx*w,z,code]]
  }
  let prev = row(0)
  for (let i = 1; i <= 12; i++) {
    const next = row(i / 12)
    for (let j = 0; j < 2; j++) {
      data.push(...prev[j],...next[j],...next[j+1],...prev[j],...next[j+1],...prev[j+1])
    }
    prev = next
  }
}

/**
 * Rig horizontal slats with two centre spacings, hanging and stacked.
 * Distances run down from the first pivot. The bottom rail follows the last slat.
 * Sample lift from zero (down) to one (up) and tilt in radians from horizontal.
 */
export function venetianBlind(count: number, pitch: number, packed: number) {
  if (!Number.isSafeInteger(count) || count < 1 || !(packed > 0 && packed < pitch && Number.isFinite(count * pitch))) {
    throw new RangeError('Expected a positive slat count and a finite pitch larger than the positive stacked pitch.')
  }
  const travel = pitch - packed
  return (lift: number, tilt: number) => {
    if (!(lift >= 0 && lift <= 1 && Math.abs(tilt) <= Math.PI / 2)) {
      throw new RangeError('Expected lift in [0, 1] and a tilt of at most a quarter turn in either direction.')
    }
    const free = (1 - lift) * count
    const drop = (index: number) => index * packed + Math.min(index, free) * travel
    return {
      rail: drop(count),
      /** Zero-based from the top. Flatten the projected face as its lower gap closes. */
      slat(index: number) {
        if (!Number.isInteger(index) || index < 0 || index >= count) throw new RangeError('Invalid slat index.')
        const gap = free - index
        const angle = gap >= 1 ? tilt : gap <= 0 ? 0 : Math.asin(Math.sin(tilt) * gap)
        return { drop: drop(index), angle }
      },
    }
  }
}

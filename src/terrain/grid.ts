/** Row-major XZ samples. Heights are measured from offsetY, defaulting to zero. */
export interface HeightGrid {
  side: number
  rows: number
  step: number
  heights: Int16Array
  offsetY?: number
}

export function checkGrid({ side, rows, step, heights, offsetY = 0 }: HeightGrid) {
  if (![side, rows, step].every(n => Number.isSafeInteger(n) && n > 0) ||
      heights.length !== side * rows || !Number.isSafeInteger(offsetY)) {
    throw new RangeError('Expected one signed height per grid point, positive integer spacing and an integer offset.')
  }
}

export function checkStep(span: number, step: number) {
  if (!Number.isSafeInteger(span) || !Number.isSafeInteger(step) || span < 1 || step < 1 || span % step) {
    throw new RangeError('Expected a positive integer step dividing the tile span.')
  }
}

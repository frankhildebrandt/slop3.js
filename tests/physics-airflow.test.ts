import { expect, test } from 'vitest'
import { Airflow } from '../src/physics/airflow.js'

test('upslope and lee winds use bilinear relief and stronger thermal columns take precedence', () => {
  const conditions = { east: 1, south: 0, wind: 1, storms: 0 }
  const up = new Airflow(5, 6, x => x * .6)
  const lee = new Airflow(5, 6, x => -x * .6)
  expect(up.clearance([2, 20, 0])).toBeCloseTo(18.8)
  expect(up.sample([0, 20, 0], 0, conditions, 20).source).toBe('ridge')
  expect(lee.sample([0, 20, 0], 0, conditions, 20).source).toBe('lee')
  expect(up.sample([0, 20, 0], 0, conditions, 20, 10, 5).source).toBe('thermal')
  expect(lee.sample([0, 20, 0], 0, conditions, 20, 4, 10).source).toBe('street')
})

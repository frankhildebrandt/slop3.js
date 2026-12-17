import { expect, test } from 'vitest'
import { filmLookShader } from '../src/post/film-looks.js'

test('compile just the chosen display transform', () => {
  expect(filmLookShader('off')).toContain('return color;')
  expect(filmLookShader('bleach')).toContain('s3BleachBypass(color)')
  expect(filmLookShader('tealOrange')).not.toContain('s3AnalogFilm')
})

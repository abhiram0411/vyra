import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { validImage } from '../server/webp'
it('validates WebP container lengths and dimension bounds before storing', () => {
  const file = readFileSync('public/design/living-orb.webp')
  expect(validImage(file)).toBe(true)
  expect(validImage(file.subarray(0, 50))).toBe(false)
  file.writeUIntLE(4096, 24, 3)
  expect(validImage(file)).toBe(false)
})

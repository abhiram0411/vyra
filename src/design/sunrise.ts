// The mark and its point-cloud version share a 64-unit grid. Measure the
// nine sunbeams and both reflections from the centre of each round stroke.
export const rays = Array.from({ length: 9 }, (_, i) => {
  const angle = (i * Math.PI) / 8
  const dx = Math.cos(angle)
  const dy = -Math.sin(angle)
  return { x: 32 + 24.5 * dx, y: 38 + 24.5 * dy, dx, dy, half: 3.5 }
})
export const reflections = [
  { x: 32, y: 46, dx: 1, dy: 0, half: 22 },
  { x: 32, y: 56, dx: 1, dy: 0, half: 12 },
]

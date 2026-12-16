export function prepare(physics, count, mixed = false) {
  if (!/^(?:[1-9]|[12][0-9]|3[0-2])$/.test(String(count))) {
    throw new RangeError('Enter a whole number from 1 to 32.')
  }
  const n = Number(count)
  const sides = mixed ? [4, 6, 8, 10, 12, 20] : [6]
  const solids = Array.from({ length: n }, (_, i) => physics.polyhedronFor(sides[i % sides.length]))
  const gap = 2.2 * Math.max(...solids.map(s => s.radius))
  const width = Math.ceil(Math.sqrt(n))
  return solids.map((solid, i) => {
    const x = (i % width - (width - 1) / 2) * gap
    const z = (Math.floor(i / width) - (Math.ceil(n / width) - 1) / 2) * gap
    return {
      solid, scale: 1, position: [x, gap + 1, z], quaternion: [0, 0, 0, 1],
      linear: [1 - x * 0.6, 0, -z * 0.6], angular: [3 + i % 7, 5, 7 - i % 4]
    }
  })
}

export function rows(input, result) {
  return result.bodies.map(({ faceIndex, frames, flags }, i) => ({
    die: i + 1, solid: input[i].solid.key, faceIndex, samples: frames.length, flags
  }))
}

import * as physics from '@openrollclient/dice/physics'
import { prepare, rows } from '../docs/throw.mjs'

try {
  const input = prepare(physics, process.argv[2] ?? '5', process.argv[3] === 'mixed')
  const start = performance.now()
  const result = physics.simulateDiceThrow(input)
  console.log('Solve time (ms)', (performance.now() - start).toFixed(2))
  console.table(rows(input, result))
  console.log('First pose', result.bodies[0].frames[0])
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

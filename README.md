# @openrollclient/dice-physics-wasm

OpenRollClient dice throw physics kernel (WebAssembly). Version 0.1.1.

Download the [release](https://github.com/OpenRollClient/orc-dice-physics-wasm/releases/tag/v0.1.1) and install the tarball with `npm install ./openrollclient-dice-physics-wasm-0.1.1.tgz`.

[Try the interactive guide](https://openrollclient.github.io/orc-dice-physics-wasm/) · [Wrapper API](https://github.com/OpenRollClient/dice#optional-throw-simulation)

## Choose a count

Clone this repository and run the following from its root with Node 22.17 or newer. The wrapper includes the kernel.

```sh
npm install --no-save https://github.com/OpenRollClient/dice/releases/download/v0.1.1/openrollclient-dice-0.1.1.tgz
node examples/run.mjs 1
node examples/run.mjs 5
node examples/run.mjs 6 mixed
node examples/run.mjs 32 mixed
```

[run.mjs](examples/run.mjs) reads the count from the command line. [prepare](docs/throw.mjs) validates it and builds one body per die. Mixed mode repeats d4, d6, d8, d10, d12 and d20. The grid spacing is 2.2 times the largest radius at unit scale. If scales differ, use the largest scaled radius instead. Keep starting heights above the floor.

## Browser

Serve docs/ over HTTP for the interactive example. It imports a pinned public wrapper from jsDelivr. With a bundler that supports URL imports such as Vite, use this module from the repository root instead.

```js
import * as physics from '@openrollclient/dice/physics'
import url from '@openrollclient/dice/physics.wasm?url'
import { prepare, rows } from './docs/throw.mjs'

const response = await fetch(url)
if (!response.ok) throw new Error('WASM download failed ' + response.status)
physics.initializeDicePhysics(await response.arrayBuffer())
const input = prepare(physics, 6, true)
const result = physics.simulateDiceThrow(input)
console.table(rows(input, result))
```

Initialize once before solving. On failure check that the URL serves binary data instead of an HTML fallback. Catch RangeError from prepare and show its message before retrying. Zero, fractions, negative counts, text and counts above 32 fail in these examples.

## Read and replay

Each output body corresponds to the input at the same index. A zero-based faceIndex identifies geometry. Look up the printed label in your own face map. Adding one only works for sequential labels in geometry order. A d4 reads its bottom face. For an already chosen value, use bindDiceSymbols from the wrapper. Check flags against EDiceSimBodyFlags.Forced for forced settling.

```js
function poseAt(body, elapsedMs) {
  const i = Math.floor(Math.max(0, elapsedMs) * 60 / 1000)
  return body.frames[Math.min(i, body.frames.length - 1)]
}
const { p, q } = poseAt(result.bodies[0], 250)
```

Use one elapsed clock for all bodies. Apply p as XYZ and q as XYZW. Defaults sample every two steps at 120 steps per second, with a 900-step budget. Use restPosition and restQuaternion for the final pose. durationMs describes simulation time. Measure wall time separately.

The 32-die guard is an example policy. To try larger counts, change the validator and HTML maximum together after profiling. There is no guaranteed portable body count. Pair checks can grow quadratically and each stored pose contains seven numbers plus container overhead. Use a worker to keep the UI responsive. Independent batches save peak memory if discarded after use, but dice in different batches never collide. For repeatable playback retain the exact wrapper and binary, ordered inputs, obstacles and settings. The example uses fixed velocities and provides no random draw.

## JavaScript wrapper

Install the [public dice wrapper](https://github.com/OpenRollClient/dice/releases/tag/v0.1.1) with the following command. It includes the compiled kernel.

```sh
npm install https://github.com/OpenRollClient/dice/releases/download/v0.1.1/openrollclient-dice-0.1.1.tgz
```

Save this example as example.mjs and run it with Node.js 22.17 or newer.

```js
import { polyhedronFor, simulateDiceThrow } from '@openrollclient/dice/physics'

const solid = polyhedronFor(6)
const { bodies } = simulateDiceThrow([{
  solid, scale: 1, position: [0, 2, 0], quaternion: [0, 0, 0, 1],
  linear: [1, 0, 0], angular: [1, 2, 3]
}])
const { faceIndex, frames } = bodies[0]
console.log({ faceIndex, samples: frames.length })
```

## Load the binary

No JavaScript wrapper or Rust source is included. The module has no imports. In Node.js, resolve the packaged binary as a file.

```js
import { readFile } from 'node:fs/promises'
const bytes = await readFile(new URL(import.meta.resolve('@openrollclient/dice-physics-wasm/dice-physics.wasm')))
const { instance } = await WebAssembly.instantiate(bytes, {})
const wasm = instance.exports
console.log(Object.keys(wasm))
```

## Packed input

Call input_data(numberOfFloat64Values), then write a Float64Array at the returned byte address in memory. Use one instance per concurrent simulation.

- Header (22 values) — dt, gravity, restitution, friction, linearDamping, angularDamping, maxSpeed, maxSpin, sleepLinear, sleepAngular, sleepSteps, maxSteps, groundY, contactRadius, bounceThreshold, contactSlop, cockedDot, stepsPerFrame, minX, maxX, minZ, maxZ.
- Each body — scale, radius, bounding radius, centrally symmetric flag, vertex count, face count, position XYZ, quaternion XYZW, linear XYZ, angular XYZ. Append scaled XYZ triples for vertices and normal XYZ, distance, index for each face.
- Each obstacle — position XYZ and radius.

Call start(bodyCount, obstacleCount, bounded), advance(maxSteps), then finish(). Use face(index) and flags(index) for the result. Read frame_numbers(index) Float64 values at frames(index), grouped as XYZ and quaternion XYZW. Copy the results before reusing the module.

# @openrollclient/dice-physics-wasm

OpenRollClient dice throw physics kernel (WebAssembly). Version 0.1.0.

Download the [release](https://github.com/OpenRollClient/orc-dice-physics-wasm/releases/tag/v0.1.0) and install the tarball with `npm install ./openrollclient-dice-physics-wasm-0.1.0.tgz`.

## JavaScript wrapper

Install the [public dice wrapper](https://github.com/OpenRollClient/dice/releases/tag/v0.1.0) with the following command. It includes the compiled kernel.

```sh
npm install https://github.com/OpenRollClient/dice/releases/download/v0.1.0/openrollclient-dice-0.1.0.tgz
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

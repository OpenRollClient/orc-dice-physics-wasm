# @openrollclient/dice-physics-wasm

OpenRollClient dice throw physics kernel (WebAssembly). Version 0.1.0.

Download the [release](https://github.com/OpenRollClient/orc-dice-physics-wasm/releases/tag/v0.1.0) and install the tarball with `npm install ./openrollclient-dice-physics-wasm-0.1.0.tgz`.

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

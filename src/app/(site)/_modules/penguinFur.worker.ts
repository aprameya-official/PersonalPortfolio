import { Color } from "three/src/math/Color.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { smoothstep } from "three/src/math/MathUtils.js";
import { createCoat, strandCounts, type Coat, type Fur } from "./penguinFur";

async function makeFur() {
  const { makeStrands } = createCoat(Color, Vector3, smoothstep);
  const fur = {} as Fur;
  for (const part of Object.keys(strandCounts) as Coat[]) {
    fur[part] = await makeStrands(part);
  }
  return fur;
}

makeFur().then((fur) => {
  // Transfer ownership of the arrays instead of copying the 22 MB coat.
  const transfer = Object.values(fur).flatMap(({ points, normals, shades }) => [
    points.buffer,
    normals.buffer,
    shades.buffer,
  ]);
  self.postMessage(fur, { transfer });
});

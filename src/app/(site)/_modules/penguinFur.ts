import type * as T from "three";

export const strandCounts = {
  body: 69000,
  head: 105000,
  paw: 9400,
  wing: 20400,
  leg: 2700,
};
export type Coat = keyof typeof strandCounts;
type Strands = ReturnType<typeof createCoat>["makeStrands"];
export type Fur = Record<Coat, Awaited<ReturnType<Strands>>>;

// Both paths use identical Three.js math. Pass just the three dependencies
// so the worker doesn't have to download the renderer's shared core bundle.
export function createCoat(
  Color: typeof T.Color,
  Vector3: typeof T.Vector3,
  smoothstep: typeof T.MathUtils.smoothstep,
) {
  const ink = new Color("#29363c");
  const slate = new Color("#526174");
  const cream = new Color("#fff8ed");
  const pink = new Color("#ff8699");

  // Three shallow valleys separate four toes. Use the same profile for the
  // undercoat, the nap and the soft shadow at the base of each toe.
  function toeValley(x: number, y: number, hand = false) {
    const groove = Math.sin(x * Math.PI * 2) * 2.5;
    return (
      Math.exp(-groove * groove) *
      smoothstep(-y, hand ? -0.05 : 0.35, hand ? 0.79 : 0.89) *
      (1 - smoothstep(Math.abs(x), 0.72, 0.93))
    );
  }

  function coatColor(
    color: T.Color,
    part: Coat,
    x: number,
    y: number,
    z: number,
  ) {
    color.copy(ink);
    x = Math.abs(x);
    if (part === "head" && z > 0) {
      // Two rounded heart lobes merge into a single white chin.
      const mask = Math.min(
        ((x - 0.36) / 0.435) ** 2 + ((y + 0.19) / 0.77) ** 2,
        (x / 0.9) ** 2 + ((y + 0.54) / 0.59) ** 2,
      );
      color.lerp(cream, 1 - smoothstep(mask, 0.95, 1.03));
      color.lerp(
        pink,
        0.91 * Math.exp(-(((x - 0.55) / 0.207) ** 2 + ((y + 0.37) / 0.132) ** 2)),
      );
      color.multiplyScalar(
        1 - 0.36 * Math.exp(-((x / 0.24) ** 2 + ((y + 0.24) / 0.1) ** 2)),
      );
    }
    if (part === "head" && z > 0) {
      // Soft occlusion around the eyes, headphones and bill.
      const socket = ((x - 0.354) / 0.197) ** 2 + ((y + 0.118) / 0.244) ** 2;
      color.multiplyScalar(
        1 -
          0.67 * Math.exp(-socket) -
          0.27 * smoothstep(x, 0.69, 0.96),
      );
    }
    if (part === "wing" || part === "paw") {
      const hand = part === "wing";
      const tip = smoothstep(-y, hand ? -0.3 : 0.04, 1);
      const lining = smoothstep(z - 0.08 * y, 0.54, 0.85);
      const wrist = hand ? 1 - smoothstep(y, 0.06, 0.32) : 1;
      color
        .lerp(slate, (hand ? 0.86 : 0.66) * tip)
        .lerp(cream, 0.83 * lining * wrist);
      color.multiplyScalar(1 - 0.52 * toeValley(x, y, hand));
      if (hand)
        color.multiplyScalar(1 - 0.32 * smoothstep(y, 0.52, 1));
    }
    if (part === "body" && z > 0) {
      color.lerp(
        cream,
        1 -
          smoothstep(
            (x / 0.795) ** 2 + ((y + 0.2) / 1.11) ** 2,
            0.97,
            1.04,
          ),
      );
      const bow = ((x - 0.19) / 0.23) ** 2 + ((y - 0.115) / 0.166) ** 2;
      const chin = smoothstep(y, -0.1, 0.44);
      color.multiplyScalar((1 - 0.7 * chin) * (1 - 0.47 * Math.exp(-bow)));
    }
    return color;
  }

  // Deform the undercoat and the strand roots with the same profile.
  function sculpt(part: Coat, p: T.Vector3) {
    const { x, y, z } = p;
    if (part === "wing" && y > 0) {
      // Continue the back of the paw up to the shoulder. A shallow waist
      // and a fuller upper arm share one silhouette through every wrist turn.
      const wrist = smoothstep(y, 0, 0.32);
      const shoulder = smoothstep(y, 0.3, 0.85);
      p.x *= 1 - 0.125 * wrist + 0.51 * shoulder;
      p.z *= 1 + 0.055 * wrist + 0.6 * shoulder;
      p.y *= 1 + 1.3 * smoothstep(y, 0, 0.89);
    } else if (part === "paw" || part === "wing") {
      // The grooves run farther up the back of the hand than the sole.
      const hand = part === "wing";
      const valley = toeValley(x, y, hand);
      p.x *= 1 - (hand ? 0.055 : 0.13) * y;
      p.y *= 1 - (hand ? 0.19 : 0.16) * valley;
      p.z *=
        (1 - (hand && z < 0 ? 0.34 : 0.24) * valley) *
        (z > 0 ? 1 - 0.09 * z : 1 + 0.12 * y);
      p.z += (hand ? 0.16 : 0.31) * Math.max(0, -y) ** 3;
    } else if (part === "body") {
      const hip = Math.max(0, -y);
      p.x *= 1 - 0.19 * y + 0.098 * hip * hip;
      p.z *= 1 - 0.135 * y;
      p.y *= 1 - 0.18 * hip * hip;
    } else if (part === "head") {
      // Give the cheeks volume without moving the eye sockets.
      const cheek = Math.max(0, 1 - 7 * (y + 0.43) ** 2);
      p.x *= 1 - 0.084 * y + 0.114 * cheek;
      p.z = z * (1 - 0.04 * y) + 0.24 * x * x * cheek * Math.max(0, z);
      if (y < 0) p.y *= 1 - 0.106 * y * y;
    }
    return p;
  }

  // A worker runs these batches uninterrupted. On browsers without workers
  // use the same generator, yielding to paint and input every few milliseconds.
  async function makeStrands(part: Coat, pause?: () => Promise<void>) {
    const count = strandCounts[part];
    const small = part === "paw" || part === "leg";
    const pos = new Vector3();
    const tint = new Color();
    const points = new Float32Array(count * 9),
      normals = new Float32Array(count * 9),
      shades = new Float32Array(count * 9);
    // A fixed seed keeps the coat identical across reloads and still exports.
    let seed = count;
    const random = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const n = new Vector3(),
      across = new Vector3(),
      tip = new Vector3(),
      flow = new Vector3();
    let sliceStart = performance.now();
    for (let i = 0; i < count; i++) {
      if (pause && (i & 2047) === 0 && performance.now() - sliceStart >= 5) {
        await pause();
        sliceStart = performance.now();
      }
      const y = random() * 2 - 1,
        angle = random() * Math.PI * 2,
        r = Math.sqrt(1 - y * y);
      const x = r * Math.cos(angle),
        z = r * Math.sin(angle);
      n.set(x, y, z);
      sculpt(part, pos.copy(n));
      if (part === "wing" && y > 0) {
        // Keep the pile brushing down the elongated forearm.
        n.y *= 0.22 + 0.78 * smoothstep(y, 0.67, 1);
        n.normalize();
      }
      const face = part === "head" && z > 0.56 && y < 0.5;
      // Trim the inside of the hand so guard hairs never cover the pads.
      const palm = part === "wing" && z > 0.42 && y < 0.46;
      const length =
        (palm ? 0.025 : face ? 0.046 : small ? 0.078 : 0.091) *
        (0.41 + random() ** 2);
      // Neighbouring hairs sweep into tufts. Keep a short pile on the face.
      const wave = Math.sin(x * 32 + 1.7 * Math.sin(y * 21) + z * 14);
      flow.set(0.35 * wave + x * 0.52, -0.74 + 0.22 * Math.sin(z * 24), 0.09);
      flow.addScaledVector(n, -flow.dot(n));
      across
        .set(random() - 0.5, random() - 0.5, random() - 0.5)
        .cross(n)
        .normalize();
      tip
        .copy(pos)
        .addScaledVector(n, length * 0.83)
        .addScaledVector(flow, length)
        .addScaledVector(across, (random() - 0.5) * length * 0.72);
      across.multiplyScalar(
        (small ? 0.016 : part === "wing" ? 0.011 : 0.006) * (0.62 + random()),
      );
      const offset = i * 9;
      pos.add(across).toArray(points, offset);
      pos.addScaledVector(across, -2).toArray(points, offset + 3);
      tip.toArray(points, offset + 6);
      const color = coatColor(tint, part, x, y, z).multiplyScalar(
        0.73 + random() * 0.35 + 0.075 * wave,
      );
      n.y += part === "body" ? 0.19 : 0.08;
      for (let j = 0; j < 9; j += 3) {
        n.toArray(normals, offset + j);
        if (j === 6) color.multiplyScalar(1.38);
        color.toArray(shades, offset + j);
      }
    }
    return { points, normals, shades };
  }

  return { sculpt, coatColor, makeStrands };
}

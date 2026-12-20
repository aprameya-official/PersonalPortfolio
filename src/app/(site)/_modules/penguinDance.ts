import { MathUtils, Vector3 } from "three";
import type { createPenguin } from "./penguinModel";

type Rig = Awaited<ReturnType<typeof createPenguin>>;
const { smoothstep, lerp } = MathUtils;
const beatMs = 500;
export const danceDuration = 12 * beatMs;

// Ease into a pose, hold its accent, then release. Times are in beats.
function hold(
  b: number,
  start: number,
  hit: number,
  release: number,
  end: number,
) {
  return smoothstep(b, start, hit) * (1 - smoothstep(b, release, end));
}

export function createDance({
  root,
  torso,
  sides,
  head,
  chin,
  mouth,
  bill,
}: Rig) {
  const pivot = new Vector3();
  return (elapsed: number) => {
    const b = elapsed / beatMs;
    const mix = hold(b, 0, 0.45, 11.22, 12);
    const opening = hold(b, 0, 0.42, 1.84, 2.65);
    const shuffle = hold(b, 6.9, 7.5, 9.14, 9.8);
    const step =
      opening * Math.sin(Math.PI * b) +
      shuffle * Math.sin(Math.PI * (b - 7) * 1.5);
    const cross = hold(b, 1.96, 2.5, 2.72, 3.19);
    const flourish = hold(b, 2.7, 3.14, 3.32, 3.92);
    const windup = hold(b, 3.35, 4.04, 4.18, 4.58);
    const pop = hold(b, 4.18, 4.56, 4.58, 4.96);
    const land = hold(b, 6.1, 6.48, 6.52, 7.08);
    const rebound = hold(b, 6.55, 7.06, 7.08, 7.4);
    const freeze = hold(b, 9.44, 10.05, 11.15, 11.88);
    const nod = hold(b, 10.27, 10.56, 10.62, 11.03);
    const kick = Math.abs(step);
    const down = 0.5 * (1 - Math.cos(2 * Math.PI * b));
    const compress = 0.055 * down + 0.105 * cross + 0.19 * windup + 0.18 * land;
    const reach = flourish + pop + rebound;

    // A ballistic arc around the belly. Pulling in the feet and flippers
    // speeds up rotation through inversion, then open out before touchdown.
    const flight = MathUtils.clamp((b - 4.56) / 1.68, 0, 1);
    const air = 4 * flight * (1 - flight);
    const tuck = hold(flight, 0.04, 0.33, 0.65, 0.95);
    const angle = -2 * Math.PI * lerp(flight, smoothstep(flight, 0, 1), 0.68);
    const profile = hold(b, 3.3, 4.6, 5.9, 7.32);
    const twist = 0.32 * step - 0.19 * freeze;
    const yaw = -1.08 * profile - 0.86 * air + twist;
    const scale = 1 - 0.12 * hold(b, 3.35, 4.98, 5.97, 7.32);
    root.scale.setScalar(scale);
    root.rotation.set(angle, lerp(root.rotation.y, yaw, mix), 0, "YXZ");
    pivot.set(0, 1.54 * scale, 0).applyQuaternion(root.quaternion);
    root.position.set(0, (1.54 + air * 0.87) * scale, 0).sub(pivot);

    // Shift weight over the support foot before kicking the other heel out.
    torso.position.x = lerp(torso.position.x, 0.17 * step + 0.16 * freeze, mix);
    torso.position.y = lerp(torso.position.y, 0.065 * reach + 0.05 * kick, mix);
    torso.rotation.z = lerp(
      torso.rotation.z,
      -0.105 * step + 0.16 * freeze,
      mix,
    );
    torso.scale.y = lerp(
      torso.scale.y,
      1 - compress + 0.036 * reach - 0.07 * tuck,
      mix,
    );
    torso.scale.x = lerp(torso.scale.x, 1 + 0.31 * compress, mix);
    head.scale.y = lerp(head.scale.y, 1 + 0.72 * compress, mix);
    head.position.y -= 0.07 * tuck;
    head.rotation.x = lerp(
      head.rotation.x,
      0.14 * down +
        0.21 * windup -
        0.26 * pop +
        0.27 * tuck +
        0.24 * land +
        0.025 * freeze +
        0.11 * nod -
        0.14 * flourish,
      mix,
    );
    head.rotation.y = lerp(head.rotation.y, -0.48 * step + 0.09 * freeze, mix);
    head.rotation.z = lerp(
      head.rotation.z,
      0.21 * step - 0.19 * cross + 0.25 * freeze + 0.09 * reach,
      mix,
    );
    const grin = Math.max(flourish, pop, rebound, 0.65 * freeze);
    if (grin > 0.02) {
      chin.position.y -= grin * 0.086;
      mouth.visible = true;
      mouth.position.y = (bill.position.y + chin.position.y) / 2;
      mouth.scale.y += 0.046 * grin;
    }

    for (const { sign, foot, wing, posePaw, lid, eye, badge } of sides) {
      const heel = Math.max(0, -sign * step);
      const swing = Math.max(0, sign * step);
      const point = sign === 1 ? freeze : 0;
      const fold = sign === -1 ? freeze : 0;
      // Counter-rotate each planted foot so the hips swivel over it.
      const plant = -twist * (1 - heel);
      const { x, z } = foot.position;
      const cos = Math.cos(plant),
        sin = Math.sin(plant);
      foot.position.x = x * cos + z * sin;
      foot.position.z = z * cos - x * sin;
      foot.position.x += sign * (0.19 * heel - 0.14 * tuck + 0.12 * point);
      foot.position.y += 0.21 * heel + 0.32 * tuck + 0.09 * fold;
      foot.position.z += 0.28 * heel + 0.17 * tuck;
      foot.rotation.x -= 0.49 * heel + 0.64 * tuck + 0.26 * fold;
      foot.rotation.y += sign * (0.38 * heel - 0.36 * swing * shuffle);
      // Sweep across the bow tie, fling both wings up, then hit a diagonal pose.
      const sweep = cross + fold;
      wing.position.z += 0.68 * sweep + 0.25 * tuck + 0.16 * heel;
      wing.position.y += 0.12 * point - 0.11 * fold;
      wing.rotation.set(
        lerp(
          wing.rotation.x,
          -0.3 - 1.2 * sweep - 0.68 * tuck + 0.91 * windup - 0.62 * heel,
          mix,
        ),
        lerp(wing.rotation.y, sign * (-0.25 * heel - 0.42 * sweep), mix),
        lerp(
          wing.rotation.z,
          sign *
            (0.56 +
              1.45 * swing +
              0.22 * heel +
              1.36 * reach +
              0.81 * land -
              0.82 * tuck -
              1.7 * sweep +
              1.44 * point),
          mix,
        ),
        "YXZ",
      );
      // Draw the shoulder in on wide side steps so the toes stay in frame.
      wing.position.x -= sign * 0.14 * swing;
      wing.scale.y += 0.08 * point;
      const showPalm = Math.max(swing, reach, point) * mix;
      posePaw(showPalm, (1 - showPalm) * (0.72 + 0.23 * tuck));
      badge.material.emissive
        .setRGB(0.6, 0.32, 0.08)
        .multiplyScalar(0.14 + 0.74 * down);
      if (mix > 0.5) {
        lid.visible =
          flourish > 0.56 ||
          tuck > 0.35 ||
          land > 0.6 ||
          (shuffle > 0.65 && b < 8.36) ||
          fold > 0.72;
        eye.visible = !lid.visible;
        eye.scale.y = 1.09 + 0.12 * pop;
      }
    }
    return air;
  };
}

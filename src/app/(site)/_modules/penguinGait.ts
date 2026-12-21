// One step in model units. During a sprint, shorten ground contact and
// spend the rest of the step in the air instead of dragging a planted paw.
const stride = 0.84;
const cadence = 6.8;
const paw = (x: number) => ({
  x,
  z: 0.628,
  lift: 0,
  load: 0,
  roll: 0,
  groundX: 0,
  groundZ: 0,
  planted: false,
  landed: false,
});

export function createGait() {
  const feet = [paw(-0.436), paw(0.436)];
  let phase = 0,
    depth = 0,
    contact = 1;
  let forward = 0,
    across = 0,
    lastFoot = -1;
  const gait = {
    feet,
    step: 0,
    bound: 0,
    update(
      dx: number,
      dz: number,
      dt: number,
      travel: number,
      center: number,
      scale: number,
      yaw: number,
    ) {
      const distance = Math.hypot(dx, dz);
      const moving = distance > 0.0001 && dt > 0 && travel > 0;
      if (moving) {
        // Advance even on the way back. Only the direction of reach changes.
        const advance = Math.min(distance / stride, dt * cadence);
        phase = (phase + advance) % 2;
        depth += dz;
        across = dx / distance;
        forward = dz / distance;
        // Ease back into a walk as the guide approaches the next section.
        // Keep at least one frame of contact even on a slow phone.
        contact = Math.max(
          advance,
          Math.min(1, (stride * advance) / distance, contact + dt * 4),
        );
      } else if (travel < 0.01) {
        phase = lastFoot === 1 ? 1 : 0;
        depth = across = forward = 0;
        contact = 1;
      }

      const half = contact / 2;
      const cos = Math.cos(yaw),
        sin = Math.sin(yaw);
      const baseZ = 0.628 - 0.16 * travel;
      gait.step = phase * Math.PI;
      const flight = Math.abs((phase % 1) - 0.5) - half;
      gait.bound =
        flight > 0
          ? 0.23 *
            travel *
            (1 - contact) *
            Math.sin((Math.PI * flight) / (1 - contact)) ** 2
          : 0;
      for (let i = 0; i < 2; i++) {
        const foot = feet[i];
        const baseX = i === 0 ? -0.436 : 0.436;
        // Zero is mid-stance, +/-1 is the top of the opposite swing.
        const p = ((phase + 1.5 - i) % 2) - 1;
        const stance = Math.abs(p) <= half;
        const swing = stance ? 0 : ((p < 0 ? p + 2 : p) - half) / (2 - contact);
        const reach = stride * 0.5 * travel;
        const offset = stance
          ? (-reach * p) / half
          : -reach * Math.cos(Math.PI * swing);
        const originX = baseX * cos + baseZ * sin;
        const originZ = baseZ * cos - baseX * sin;
        let x = baseX + offset * (across * cos - forward * sin);
        let z = baseZ + offset * (across * sin + forward * cos);
        let lift = travel * Math.sin(Math.PI * swing) ** 2;
        foot.landed = false;
        if (moving && stance && foot.planted) {
          // Invert the body's rotation and scale to hold the same spot on
          // the ground as the guide turns and shrinks away from the hero.
          const u = (foot.groundX - center) / scale - originX;
          const v = foot.groundZ - depth - originZ;
          if (u * u + v * v <= 0.55 ** 2) {
            x = baseX + u * cos - v * sin;
            z = baseZ + u * sin + v * cos;
          } else {
            // A sharp turn can take the hip out of reach before toe-off.
            foot.planted = false;
          }
        } else {
          foot.planted = false;
        }
        if (!foot.planted) {
          // Limit the free paw's speed through reversals and the final
          // settling step. A paw that pushed off must wait its next turn.
          const delta = Math.hypot(x - foot.x, z - foot.z);
          const blend =
            travel > 0 && delta > 0 ? Math.min(1, (dt * 12) / delta) : 1;
          x = foot.x + (x - foot.x) * blend;
          z = foot.z + (z - foot.z) * blend;
          if (moving && stance && lastFoot !== i) {
            foot.groundX = center + (x * cos + z * sin) * scale;
            foot.groundZ = depth + z * cos - x * sin;
            lastFoot = i;
            foot.landed = foot.planted = true;
          } else if (blend < 1 || (moving && stance)) {
            lift = Math.max(lift, 0.38 * travel);
          }
        }
        foot.x = x;
        foot.z = z;
        foot.lift = lift;
        foot.load = foot.planted
          ? travel * Math.cos((Math.PI * p) / contact) ** 2
          : 0;
        foot.roll = Math.sin(2 * Math.PI * swing) * lift;
      }
    },
  };
  return gait;
}

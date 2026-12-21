// Run with node --experimental-strip-types --test tests/penguinGait.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createGait } from "../src/app/(site)/_modules/penguinGait.ts";

test("the stance paw stays planted while turning, resizing and reversing", () => {
  const gait = createGait();
  let center = 800,
    depth = 0,
    holds = 0;
  const previous = [null, null];
  for (let frame = 0; frame < 300; frame++) {
    const direction = frame < 150 ? 1 : -1;
    const dx = direction * (frame % 50 < 25 ? 0.03 : 0.09);
    const dz = direction * 0.035;
    const yaw = Math.sin(frame / 24);
    const scale = 60 + 20 * Math.sin(frame / 45);
    center += dx * scale;
    depth += dz;
    gait.update(dx, dz, 1 / 60, 1, center, scale, yaw);
    gait.feet.forEach(({ x, z, planted, lift }, i) => {
      const worldX = center + (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale;
      const worldZ = depth + z * Math.cos(yaw) - x * Math.sin(yaw);
      if (planted && previous[i]) {
        assert.ok(Math.abs(worldX - previous[i][0]) < 1e-8);
        assert.ok(Math.abs(worldZ - previous[i][1]) < 1e-8);
        assert.equal(lift, 0);
        holds++;
      }
      previous[i] = planted ? [worldX, worldZ] : null;
    });
  }
  assert.ok(holds > 180);
});

test("a quick crossing keeps alternating contacts at low and high frame rates", () => {
  for (const rate of [15, 20, 24, 30, 60, 120]) {
    const gait = createGait();
    let last = -1,
      contacts = 0,
      airborne = 0;
    for (let frame = 0; frame < 2 * rate; frame++) {
      gait.update(23 / rate, 0, 1 / rate, 1, (frame * 23) / rate, 1, 1.24);
      if (gait.bound > 0) airborne++;
      gait.feet.forEach(({ landed }, i) => {
        if (landed) {
          assert.notEqual(last, i);
          last = i;
          contacts++;
        }
      });
    }
    assert.ok(
      contacts >= 13 && contacts <= 14,
      rate + " fps, " + contacts + " contacts",
    );
    assert.ok(airborne > 0);
  }
});

test("a pause returns both paws to rest without another footprint", () => {
  const gait = createGait();
  for (let i = 0; i < 9; i++) gait.update(0, 0.18, 1 / 60, 1, 50, 40, 0.4);
  gait.update(0, 0, 1 / 60, 0, 50, 40, 0);
  assert.equal(gait.bound, 0);
  for (const foot of gait.feet) {
    assert.equal(foot.landed, false);
    assert.equal(foot.lift, 0);
    assert.equal(Math.abs(foot.x), 0.436);
    assert.equal(foot.z, 0.628);
  }
});

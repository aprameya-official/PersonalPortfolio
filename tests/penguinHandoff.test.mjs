import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandoff } from "../src/app/(site)/_modules/penguinHandoff.ts";

test("a fast jump puts the old item away before lifting the new one", () => {
  for (const fps of [15, 30, 60, 120]) {
    const hand = createHandoff();
    hand.update("about", 1, 0, true);
    for (let i = 0; i < fps; i++) {
      const { section, progress } = hand;
      hand.update("education", 1, 1 / fps, false);
      const before = section === "about" ? -progress : progress;
      const after = hand.section === "about" ? -hand.progress : hand.progress;
      assert.ok(after >= before);
      assert.ok(after - before <= 1 / (fps * 0.27) + 1e-8);
    }
    assert.equal(hand.section, "education");
    assert.equal(hand.progress, 1);
    assert.equal(hand.moving, false);
  }
});

test("reversing a partial tuck restores the held prop without a pop", () => {
  const hand = createHandoff();
  hand.update("skills", 1, 0, true);
  hand.update("skills", 0.65, 0.1, false);
  hand.update("about", 1, 0.05, false);
  assert.equal(hand.section, "skills");
  const middle = hand.progress;
  assert.ok(middle > 0 && middle < 0.65);
  hand.update("skills", 1, 0.05, false);
  assert.ok(hand.progress > middle && hand.progress < 0.65);
  hand.update("", 0, 0, true);
  assert.equal(hand.progress, 0);
  assert.equal(hand.moving, false);
});

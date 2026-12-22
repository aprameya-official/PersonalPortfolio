import { test } from "node:test";
import assert from "node:assert/strict";
import {
  change,
  tokenize,
  suggest,
  bio,
  readBio,
  kinds,
  samples,
} from "../src/entities.mjs";
import { readFileSync } from "node:fs";
const stats = JSON.parse(
  readFileSync(new URL("../src/results.json", import.meta.url)),
);
test("recognise whole words and multi-token names in the fictional notes", () => {
  const t = tokenize(samples[0][1]);
  assert.deepEqual(
    bio(t, suggest(t))
      .slice(0, 3)
      .map((r) => r.tag),
    ["B-PER", "I-PER", "O"],
  );
  assert.equal(suggest(tokenize("କାଶବିହୀନ")).length, 0);
  assert.equal(
    new Set(
      samples.flatMap(([, text]) => suggest(tokenize(text)).map((s) => s.type)),
    ).size,
    kinds.length,
  );
});
test("all exported BIO tags survive reimport", () => {
  for (const [, text] of samples) {
    const t = tokenize(text),
      rows = bio(t, suggest(t));
    const restored = readBio(rows.map((r) => r.word + " " + r.tag).join("\n"));
    assert.deepEqual(restored.spans, suggest(t));
  }
});
test("editing clears overlaps without mutating the old selection", () => {
  const spans = suggest(tokenize("ମୀରା ଜ୍ୱର"));
  const updated = change(spans, 0, 1, "SYM");
  assert.equal(spans.length, 2);
  assert.equal(updated.length, 1);
  assert.deepEqual(change(updated, 0, 1, null), []);
});
test("reject malformed BIO continuations and unknown labels", () => {
  for (const raw of [
    "a I-PER",
    "a B-PER\nb I-LOC",
    "a B-TAG",
    "a B-PER\n\nb I-PER",
  ])
    assert.throws(() => readBio(raw));
});
test("notebook tables preserve recorded counts and peak validation F1", () => {
  assert.equal(stats.epochs.length, 10);
  assert.equal(Math.max(...stats.epochs.map((row) => row[4])), 0.927713);
  assert.equal(
    stats.report.reduce((n, row) => n + Number(row[4]), 0),
    16555,
  );
  assert.equal(
    Object.values(stats.counts).reduce((a, b) => a + b),
    66410,
  );
});

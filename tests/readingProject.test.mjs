import { test } from "node:test";
import assert from "node:assert/strict";
import { readingProject } from "../src/app/(site)/_modules/readingProject.ts";

const cards = [
  { top: 160, bottom: 820 },
  { top: 860, bottom: 1160 },
  { top: 1200, bottom: 1650 },
];

test("the reading area starts below the guide, including for a tall card", () => {
  assert.equal(readingProject(cards, -1, 180, 844), 0);
  assert.equal(readingProject(cards, 0, 650, 1100), 1);
  assert.equal(readingProject(cards, 0, 1400, 1630), 2);
});

test("small reversals in the gutter keep the current project in both directions", () => {
  assert.equal(readingProject(cards, 0, 620, 1080), 0);
  assert.equal(readingProject(cards, 1, 600, 1060), 1);
  assert.equal(readingProject(cards, 1, 570, 1030), 0);
});

test("the guide releases projects outside the reading area", () => {
  assert.equal(readingProject([], -1, 80, 600), -1);
  assert.equal(readingProject(cards, -1, -400, 200), -1);
  assert.equal(readingProject(cards, 2, 1600, 2100), -1);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { searchMenu } from "../src/components/layouts/layout-main/search.ts";

const sections = [
  { id: "my-fun-facts", title: "After hours" },
  { id: "experience", title: "Experience" },
];
const jobs = [
  { id: "experience", title: "Software Developer · Politikos · Full-time" },
  { id: "experience", title: "Cybersecurity Virtual Experience Program · Mastercard · Forage job simulation" },
];

test("blank searches list sections only, with support for shell-style anchors", () => {
  assert.deepEqual(searchMenu("  ", sections, jobs), sections);
  for (const term of ["#after-hours", "After hours", "~/my-fun-facts"]) {
    assert.deepEqual(searchMenu(term, sections, jobs), [sections[0]]);
  }
});

test("search finds an employer and role in either order", () => {
  assert.deepEqual(searchMenu("POLITIKOS developer", sections, jobs), [jobs[0]]);
  assert.deepEqual(searchMenu("mastercard cybersecurity", sections, jobs), [jobs[1]]);
  assert.deepEqual(searchMenu("Forage Politikos", sections, jobs), []);
});

test("section links precede card results and language names keep punctuation", () => {
  assert.deepEqual(searchMenu("experience", sections, jobs), [sections[1], jobs[1]]);
  const skills = ["C", "C++", "C#"].map(title => ({ id: "skills", title }));
  assert.deepEqual(searchMenu("C++", sections, skills), [skills[1]]);
  assert.deepEqual(searchMenu("C#", sections, skills), [skills[2]]);
});

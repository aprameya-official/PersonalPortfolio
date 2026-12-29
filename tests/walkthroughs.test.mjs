import {test} from "node:test";
import assert from "node:assert/strict";
import {walkthroughs} from "../src/components/modules/walkthroughs.ts";
import {PROJECTS} from "../src/constants/projects.ts";
test("each standard project has a complete three-step case study",()=>{
 for(const {title} of PROJECTS.filter(project=>!project.featured)){
  assert.equal(walkthroughs[title].length,3);
  assert.equal(new Set(walkthroughs[title].map(([label])=>label)).size,3);
  assert.ok(walkthroughs[title].every(step=>step.every(Boolean)));
 }
});

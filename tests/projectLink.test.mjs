import test from "node:test";
import assert from "node:assert/strict";
import {gallerySelection,galleryLink} from "../src/components/modules/projectLink.ts";

test("only shared filters and view mode round-trip in the fragment",()=>{
 for(const compact of [true,false]){
  const url=new URL(galleryLink("https://portfolio.test/projects?ref=ignored#old","C++ & React",compact));
  assert.equal(url.search,"");
  assert.deepEqual(gallerySelection(url.hash),{compact,query:"C++ & React"});
 }
 assert.equal(gallerySelection("#gallery=unknown"),null);
 assert.equal(gallerySelection("#contacts"),null);
 assert.equal(gallerySelection("#gallery=index&q="+"z".repeat(400)).query.length,120);
});

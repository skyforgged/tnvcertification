import assert from "node:assert/strict";
import test from "node:test";
import { validatePageImageRecords } from "../src/lib/page-image-validation.mjs";
test("accepts unique images per URL",()=>assert.deepEqual(validatePageImageRecords([{route:"/",src:"/a.webp",hash:"a"},{route:"/articles/",src:"/b.webp",hash:"b"}]),[]));
test("rejects duplicate image paths",()=>assert.ok(validatePageImageRecords([{route:"/",src:"/same.webp"},{route:"/articles/",src:"/same.webp"}]).some(x=>x.rule==="PAGE-IMAGE-003")));
test("rejects identical image bytes under different names",()=>assert.ok(validatePageImageRecords([{route:"/",src:"/a.webp",hash:"same"},{route:"/articles/",src:"/b.webp",hash:"same"}]).some(x=>x.rule==="PAGE-IMAGE-004")));
test("rejects duplicate canonical URLs",()=>assert.ok(validatePageImageRecords([{route:"/",src:"/a.webp"},{route:"/",src:"/b.webp"}]).some(x=>x.rule==="PAGE-IMAGE-001")));
test("allows one archive hero to be shared by its pagination group",()=>assert.deepEqual(validatePageImageRecords([
  {route:"/schedules/",src:"/calendar.webp",hash:"a",imageGroup:"/schedules/"},
  {route:"/schedules/page/2/",src:"/calendar.webp",hash:"a",imageGroup:"/schedules/"},
  {route:"/en/schedules/",src:"/calendar-en.webp",hash:"b",imageGroup:"/en/schedules/"},
  {route:"/en/schedules/page/2/",src:"/calendar-en.webp",hash:"b",imageGroup:"/en/schedules/"},
]),[]));
test("rejects an archive hero reused outside its pagination group",()=>{
  const diagnostics = validatePageImageRecords([
    {route:"/schedules/",src:"/calendar.webp",hash:"a",imageGroup:"/schedules/"},
    {route:"/",src:"/calendar.webp",hash:"a"},
  ]);
  assert.ok(diagnostics.some(x=>x.rule==="PAGE-IMAGE-003"));
  assert.ok(diagnostics.some(x=>x.rule==="PAGE-IMAGE-004"));
});
test("audit groups schedule and article pagination routes with their archive root",async()=>{
  const { archiveImageGroup } = await import("../scripts/audit-page-images.mjs");
  assert.equal(archiveImageGroup("/schedules/"),"/schedules/");
  assert.equal(archiveImageGroup("/schedules/page/2/"),"/schedules/");
  assert.equal(archiveImageGroup("/en/schedules/page/14/"),"/en/schedules/");
  assert.equal(archiveImageGroup("/articles/"),"/articles/");
  assert.equal(archiveImageGroup("/articles/page/2/"),"/articles/");
  assert.equal(archiveImageGroup("/en/articles/page/2/"),"/en/articles/");
});

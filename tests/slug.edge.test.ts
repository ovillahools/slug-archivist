import test from "node:test";
import assert from "node:assert/strict";

import { slugify, uniqueSlug } from "../src/slug.ts";

test("empty input yields an empty slug", () => {
  assert.equal(slugify("   "), "");
});

test("length cap trims a trailing custom separator", () => {
  assert.equal(slugify("Log archive", { maxLength: 4, separator: "_" }), "log");
});

test("uniqueSlug uses the requested separator", () => {
  assert.equal(uniqueSlug("log_archive", ["log_archive"], "_"), "log_archive_2");
});

test("apostrophes are removed rather than replaced", () => {
  assert.equal(slugify("It's an archive"), "its-an-archive");
});

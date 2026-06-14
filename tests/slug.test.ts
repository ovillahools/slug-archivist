import test from "node:test";
import assert from "node:assert/strict";

import { slugify, slugifyMany, transliterate, uniqueSlug } from "../src/slug.ts";

test("slugify lowercases and hyphenates words", () => {
  assert.equal(slugify("Hello World"), "hello-world");
});

test("slugify strips punctuation and collapses runs", () => {
  assert.equal(slugify("  Logs: rotate, archive!  "), "logs-rotate-archive");
});

test("transliterate folds common diacritics", () => {
  assert.equal(transliterate("Café Überblick"), "Cafe Uberblick");
});

test("slugify transliterates before normalising", () => {
  assert.equal(slugify("Café Überblick"), "cafe-uberblick");
});

test("slugify respects the max length without a trailing separator", () => {
  assert.equal(slugify("Hello World Archive", { maxLength: 12 }), "hello-world");
});

test("slugify keeps case when lowercase is disabled", () => {
  assert.equal(slugify("Hello World", { lowercase: false }), "Hello-World");
});

test("slugify uses a custom separator", () => {
  assert.equal(slugify("Hello World", { separator: "_" }), "hello_world");
});

test("uniqueSlug returns the base when free", () => {
  assert.equal(uniqueSlug("hello-world", ["other"]), "hello-world");
});

test("uniqueSlug appends the next free counter", () => {
  assert.equal(uniqueSlug("hello-world", ["hello-world", "hello-world-2"]), "hello-world-3");
});

test("slugifyMany resolves collisions inside one batch", () => {
  assert.deepEqual(slugifyMany(["Hello World", "Hello, World!", "hello world"]), [
    "hello-world",
    "hello-world-2",
    "hello-world-3",
  ]);
});

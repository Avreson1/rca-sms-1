import assert from "node:assert/strict";
import test from "node:test";
import { escapeLike, orValue } from "./filters";

test("escapeLike neutralises LIKE metacharacters", () => {
  assert.equal(escapeLike("amina_bello"), "amina\\_bello");
  assert.equal(escapeLike("100%"), "100\\%");
  assert.equal(escapeLike("a\\b"), "a\\\\b");
});

test("orValue quotes values so commas and parentheses stay literal", () => {
  assert.equal(orValue("a,b)"), '"a,b)"');
  assert.equal(orValue('x"y'), '"x\\"y"');
  assert.equal(orValue("x\\y"), '"x\\\\y"');
});

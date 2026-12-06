import assert from "node:assert/strict";
import test from "node:test";
import { isCrossSiteMutation } from "./origin";

const req = (method: string, headers: Record<string, string>) =>
  new Request("http://app.example.com/api/students", { method, headers });

test("same-origin POST is allowed", () => {
  assert.equal(isCrossSiteMutation(req("POST", { origin: "http://app.example.com", host: "app.example.com" })), false);
});

test("cross-site POST is blocked", () => {
  assert.equal(isCrossSiteMutation(req("POST", { origin: "https://evil.test", host: "app.example.com" })), true);
});

test("forwarded host from the TLS proxy is honoured", () => {
  const r = req("DELETE", { origin: "https://rca.onrender.com", host: "10.0.0.5:3000", "x-forwarded-host": "rca.onrender.com" });
  assert.equal(isCrossSiteMutation(r), false);
});

test("GET and Origin-less requests pass", () => {
  assert.equal(isCrossSiteMutation(req("GET", { origin: "https://evil.test" })), false);
  assert.equal(isCrossSiteMutation(req("POST", {})), false);
});

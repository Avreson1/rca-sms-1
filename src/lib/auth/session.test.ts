import assert from "node:assert/strict";
import test from "node:test";
import { createSessionToken, SESSION_MAX_SECONDS, verifySessionToken, type SessionUser } from "./session";
import { requestClientIp } from "./login-throttle";

const user: SessionUser = { username: "u", fullName: "U", role: "TEACHER", staffId: "", email: "" };

test("fresh token verifies and tampering is rejected", async () => {
  const token = await createSessionToken(user, "secret");
  assert.equal((await verifySessionToken(token, "secret"))?.username, "u");
  assert.equal(await verifySessionToken(token, "other"), null);
  const [body, sig] = token.split(".");
  assert.equal(await verifySessionToken(`${body}x.${sig}`, "secret"), null);
});

test("session older than the absolute lifetime is rejected even when refreshed", async () => {
  const old = Math.floor(Date.now() / 1000) - SESSION_MAX_SECONDS - 10;
  const token = await createSessionToken({ ...user, authAt: old }, "secret");
  assert.equal(await verifySessionToken(token, "secret"), null);
});

test("authAt survives a refresh", async () => {
  const t0 = Math.floor(Date.now() / 1000) - 600;
  const first = await verifySessionToken(await createSessionToken({ ...user, authAt: t0 }, "s"), "s");
  assert.equal(first?.authAt, t0);
});

test("client ip is the last x-forwarded-for entry, not the forgeable first", () => {
  const req = new Request("http://x", { headers: { "x-forwarded-for": "6.6.6.6, 1.2.3.4" } });
  assert.equal(requestClientIp(req), "1.2.3.4");
});

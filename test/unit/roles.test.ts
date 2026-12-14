import assert from "node:assert/strict";
import { test } from "node:test";
import { asRole, canManage } from "../../nbe/auth/roles.ts";

test("unknown roles fall back to member", () => {
  assert.equal(asRole("root"), "member");
  assert.equal(asRole("admin"), "admin");
  assert.equal(asRole(""), "member");
});

test("members cannot manage the portal, managers and admins can", () => {
  assert.equal(canManage("member"), false);
  assert.equal(canManage("manager"), true);
  assert.equal(canManage("admin"), true);
});

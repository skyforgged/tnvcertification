import test from "node:test";
import assert from "node:assert/strict";
import { isGoogleSiteVerificationFile } from "../scripts/audit-page-images.mjs";

test("Google Search Console verification HTML is excluded from page-image auditing", () => {
  assert.equal(isGoogleSiteVerificationFile("dist/google84bc0940c2f08374.html"), true);
  assert.equal(isGoogleSiteVerificationFile("dist/googleabcdef0123456789.html"), true);
});

test("ordinary HTML files are not treated as Google verification artifacts", () => {
  assert.equal(isGoogleSiteVerificationFile("dist/index.html"), false);
  assert.equal(isGoogleSiteVerificationFile("dist/404.html"), false);
  assert.equal(isGoogleSiteVerificationFile("dist/google-verification.html"), false);
  assert.equal(isGoogleSiteVerificationFile("dist/google84bc0940c2f08374.txt"), false);
});

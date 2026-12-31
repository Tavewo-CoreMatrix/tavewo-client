// node scripts/check-share-pages.mjs : checks the share pages build.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SHARE_PAGES, sharePageHtml } from "./share-pages.mjs";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
for (const p of SHARE_PAGES) {
  const html = sharePageHtml(index, p);
  assert.match(html, /<meta property="og:image" content="https:\/\/www\.tavewo\.com\/images\/respondralert-share\.jpg" \/>/);
  assert.match(html, /<title>respondRalert: personal safety app for Nigeria<\/title>/);
  assert.match(html, /play\.google\.com\/store\/apps\/details\?id=com\.tavewo\.respondr/);
  assert.doesNotMatch(html, /police|ambulance|dispatch/i, "never imply respondRalert sends police or an ambulance");
  const i = vercel.rewrites.findIndex((r) => r.source === p.path && r.destination === `/${p.file}`);
  assert.ok(i >= 0 && i < vercel.rewrites.findIndex((r) => r.source === "/(.*)"), `${p.path} rewrite comes before the catch-all`);
}
console.log(`share pages ok (${SHARE_PAGES.length})`);

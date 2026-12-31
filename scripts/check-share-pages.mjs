// node scripts/check-share-pages.mjs : checks the share pages build.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SHARE_PAGES, sharePageHtml } from "./share-pages.mjs";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
for (const p of SHARE_PAGES) {
  const html = sharePageHtml(index, p);
  assert.ok(html.includes(`<meta property="og:image" content="https://www.tavewo.com${p.image}" />`), `${p.path} share image`);
  assert.ok(html.includes(`<title>${p.title}</title>`), `${p.path} title`);
  if (p.path === "/respondralert") {
    assert.match(html, /play\.google\.com\/store\/apps\/details\?id=com\.tavewo\.respondr/);
    assert.doesNotMatch(html, /police|ambulance|dispatch/i, "never imply respondRalert sends police or an ambulance");
  } else {
    assert.doesNotMatch(html, /al:android:package/, `${p.path} has no respondRalert app links`);
  }
  const i = vercel.rewrites.findIndex((r) => r.source === p.path && r.destination === `/${p.file}`);
  assert.ok(i >= 0 && i < vercel.rewrites.findIndex((r) => r.source === "/(.*)"), `${p.path} rewrite comes before the catch-all`);
}
console.log(`share pages ok (${SHARE_PAGES.length})`);

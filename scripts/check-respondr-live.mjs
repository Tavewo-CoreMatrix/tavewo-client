// Checks the respondRalert live-location page and address aliases (26 Dec 2026).
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const app = read("src/App.jsx");
for (const path of ["/r/:token", "/respondralert/live/:token", "/respondralert/privacy", "/respondralert/delete-account", "/respondr/privacy", "/respondr/delete-account"]) {
  assert.ok(app.includes(`path="${path}"`), `missing route ${path}`);
}
const live = read("src/pages/RespondrLive.jsx");
assert.match(live, /rpc\("live_incident", \{ p_token: token \}\)/);
assert.match(live, /noindex, nofollow/);
assert.match(live, /does not send the police or an ambulance/);
assert.doesNotMatch(live, /police (are|will be) (sent|on (their|the) way)|ambulance (is|will be) sent|help is on the way/i);
assert.match(live, /Get it on Google Play/);
const robots = read("public/robots.txt");
assert.match(robots, /Disallow: \/r\//);
console.log("respondRalert live page checks passed");

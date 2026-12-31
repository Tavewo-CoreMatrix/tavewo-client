// Share pages (31 Dec 2026). The site is built in the browser, so link
// previews (WhatsApp, Facebook, X) and Meta's ad checks see only an empty
// page called "TAVEWO Ventures Ltd". For the pages we advertise, this writes
// a copy of index.html with the right title, description and share image,
// plus a short readable summary that the app replaces when it loads.
// Served by vercel.json rewrites placed before the catch-all.

const SITE = "https://www.tavewo.com";
const PLAY = "https://play.google.com/store/apps/details?id=com.tavewo.respondr";

export const SHARE_PAGES = [
  {
    file: "respondralert.html",
    path: "/respondralert",
    title: "respondRalert: personal safety app for Nigeria",
    description:
      "One tap sends your location to your trusted contacts, records what is happening, and keeps watch on risky trips. Free on Android.",
    image: "/images/respondralert-share.jpg",
    body: `<main style="font-family:Poppins,Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 20px;color:#062c6a">
<h1>respondRalert: help from the people who matter, fast</h1>
<p>A personal safety app for Nigeria by CoreMatrix, a division of TAVEWO Ventures Ltd. One tap sends your location to your trusted contacts, records what is happening, and keeps watch on risky trips.</p>
<ul><li>SOS in one tap</li><li>Safety Timer for trips</li><li>Silent and duress alerts</li><li>Live location link for your trusted contacts</li></ul>
<p><a href="${PLAY}">Get respondRalert on Google Play</a></p>
</main>`,
  },
  {
    file: "corematrix.html",
    path: "/corematrix",
    title: "CoreMatrix | Software for Nigerian businesses",
    description:
      "We build the apps, websites and online stores your business runs on, and connect them to the systems you already use. Book a free conversation.",
    image: "/images/corematrix-share.jpg",
    android: false,
    body: `<main style="font-family:Poppins,Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 20px;color:#062c6a">
<h1>CoreMatrix: software for Nigerian businesses</h1>
<p>CoreMatrix, a division of TAVEWO Ventures Ltd, builds the apps, websites and online stores your business runs on, and connects them to the systems you already use.</p>
<ul><li>Websites and online stores</li><li>Mobile apps</li><li>Systems that talk to each other</li><li>Dashboards and reports</li></ul>
<p><a href="${SITE}/contact">Book a free conversation</a></p>
</main>`,
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** index.html with the page's own head tags and readable summary. */
export function sharePageHtml(indexHtml, p) {
  const url = SITE + p.path;
  const img = SITE + p.image;
  const head = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="TAVEWO Ventures Ltd" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ...(p.android === false
      ? []
      : [
          `<meta property="al:android:package" content="com.tavewo.respondr" />`,
          `<meta property="al:android:app_name" content="respondRalert" />`,
          `<meta property="al:android:url" content="respondr://" />`,
        ]),
  ].join("\n    ");
  const out = indexHtml
    .replace(/<title>[^<]*<\/title>/, head)
    .replace('<div id="root"></div>', `<div id="root">${p.body}</div>`);
  if (out === indexHtml || !out.includes('og:title') || !out.includes(p.body)) throw new Error(`share page ${p.file}: index.html did not match`);
  return out;
}

/** Vite plugin: writes the share pages into dist after the build. */
export function sharePages() {
  return {
    name: "share-pages",
    apply: "build",
    async writeBundle(options) {
      const { readFile, writeFile } = await import("node:fs/promises");
      const { join } = await import("node:path");
      const dir = options.dir ?? "dist";
      const index = await readFile(join(dir, "index.html"), "utf8");
      for (const p of SHARE_PAGES) await writeFile(join(dir, p.file), sharePageHtml(index, p));
    },
  };
}

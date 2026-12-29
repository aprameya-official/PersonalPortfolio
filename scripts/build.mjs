import { copyFile, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { build } from "vite";
import { firstFrame, writePosters } from "./first-frame.mjs";

// Use the same JSX, CSS module names and Preact runtime for both builds.
// The server renderer and asset generation stay outside the published folder.
// Split the optional WebGL runtime without pulling it into the initial page.
const client = await build({ build: {
  outDir: "out",
  rolldownOptions: {output: {codeSplitting: {groups: [
    {name: "three-core", test: /three[\\/]build[\\/]three\.core\.js$/},
    {name: "three-renderer", test: /three[\\/]build[\\/]three\.module\.js$/},
  ]}}},
} });
await build({
  build: {
    ssr: "src/prerender.tsx",
    outDir: ".prerender",
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: "render.mjs" } },
  },
});

const { render, paths } = await import("../.prerender/render.mjs");
// Never publish HTML whose boot scripts will be blocked by the deployment policy.
const config = JSON.parse(await readFile("vercel.json", "utf8"));
const policy = config.headers.find(rule => rule.source === "/(.*)").headers
  .find(header => header.key === "Content-Security-Policy").value;
const template = await readFile("out/index.html", "utf8");
const { output } = Array.isArray(client) ? client[0] : client;
const sheet = output.find((entry) => entry.fileName.endsWith(".css"));
if (!sheet) throw new Error("Missing portfolio styles");

const css = await readFile("out/" + sheet.fileName, "utf8");
const [preview] = await Promise.all([firstFrame(), writePosters()]);
for (const path of paths) {
  const home = path === "/";
  const { head, glass, markup } = await render(path);
  const page = template
    .replace("<title>Aprameya Pattnaik</title>", () => head)
    .replace("<!--glass-->", () => glass)
    .replace("<!--portfolio-->", () => markup)
    .replace("<!--preview-->", () => home ? preview : "")
    .replace(/<link rel="stylesheet"[^>]*>/, (link) =>
      home ? `<style>${css}</style>` : link,
    );
  if (!page.includes(markup) || !page.includes(head)) {
    throw new Error("Incomplete static page " + path);
  }
  for (const [, attrs, body] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc=/.test(attrs) || !body.trim()) continue;
    const hash = createHash("sha256").update(body.replace(/\r\n?/g, "\n")).digest("base64");
    if (!policy.includes("'sha256-" + hash + "'")) {
      throw new Error("Unapproved inline script on " + path + ". Review before updating the CSP hash.");
    }
  }
  await writeFile(`out${home ? "/index" : path}.html`, page);
}
for (const asset of ["sitemap.xml", "robots.txt"]) {
  await copyFile("src/app/" + asset, "out/" + asset);
}

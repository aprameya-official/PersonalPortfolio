import { copyFile, readFile, writeFile } from "node:fs/promises";
import { build } from "vite";
import { firstFrame, writePosters } from "./first-frame.mjs";

// Use the same JSX, CSS module names and Preact runtime for both builds.
// The server renderer and asset generation stay outside the published folder.
const client = await build({ build: { outDir: "out" } });
await build({
  build: {
    ssr: "src/prerender.tsx",
    outDir: ".prerender",
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: "render.mjs" } },
  },
});

const { render, paths } = await import("../.prerender/render.mjs");
const template = await readFile("out/index.html", "utf8");
const { output } = Array.isArray(client) ? client[0] : client;
const scene = output.find(
  (entry) => entry.type === "chunk" && entry.facadeModuleId?.endsWith("/penguinScene.ts"),
);
const sheet = output.find((entry) => entry.fileName.endsWith(".css"));
if (!scene || !sheet) throw new Error("Missing portfolio styles or 3D scene");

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
    .replace("<!--critical-->", () => home
      ? `<link rel="modulepreload" href="/${scene.fileName}">`
      : "")
    .replace(/<link rel="stylesheet"[^>]*>/, (link) =>
      home ? `<style>${css}</style>` : link,
    );
  if (!page.includes(markup) || !page.includes(head)) {
    throw new Error("Incomplete static page " + path);
  }
  await writeFile(`out${home ? "/index" : path}.html`, page);
}
for (const asset of ["sitemap.xml", "robots.txt"]) {
  await copyFile("src/app/" + asset, "out/" + asset);
}

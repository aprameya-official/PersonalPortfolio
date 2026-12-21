// Optional art build. Run with playwright-core and Chrome installed, then
// commit the output so production only needs to decode the finished frames.
import { createRequire } from "node:module";
import { build } from "vite";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const bundles = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: {
      entry: "scripts/switch-studio.js",
      name: "studio",
      formats: ["iife"],
    },
  },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({
    content: (Array.isArray(bundles) ? bundles[0] : bundles).output[0].code,
  });
  const frames = await page.evaluate(() => window.studio.render());
  const size = 84;
  const tiles = await Promise.all(
    frames.map(async (url, index) => {
      const input = await sharp(Buffer.from(url.split(",")[1], "base64"))
        .resize(size, size)
        .png()
        .toBuffer();
      return {
        input,
        left: (index % 21) * size,
        top: Math.floor(index / 21) * size,
      };
    }),
  );
  const sheet = sharp({
    create: {
      width: size * 21,
      height: size * 2,
      channels: 4,
      background: "#0000",
    },
  }).composite(tiles);
  await sheet
    .avif({ quality: 56, effort: 6 })
    .toFile("public/images/polar-pull.avif");
  await Promise.all(
    [0, 21].map((i) =>
      sharp(tiles[i].input)
        .webp({ quality: 88 })
        .toFile("public/images/" + (i ? "dark-" : "") + "penguin-switch.webp"),
    ),
  );
} finally {
  await browser.close();
}

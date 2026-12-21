import { readdir } from "node:fs/promises";
import sharp from "sharp";

// Only the initial HTML needs these previews. Keep them out of client JS.
// The actual poster and avatar still load at full resolution.
async function preview(file, width) {
  const image = await sharp(`public/images/${file}.webp`)
    .resize(width)
    .avif({ quality: width === 84 ? 72 : 48, effort: 6 })
    .toBuffer();
  return `url("data:image/avif;base64,${image.toString("base64")}")`;
}

async function palette(dark) {
  const prefix = dark ? "dark-" : "";
  const [asleep, awake, avatar] = await Promise.all([
    preview(prefix + "nap-400", 300),
    preview(prefix + "penguin-400", 210),
    preview(prefix + "penguin-switch", 84),
  ]);
  const root = dark ? "html.dark" : "html";
  return `
    ${root} .penguin picture {
      --nap-preview: ${asleep};
      --awake-preview: ${awake};
    }
    ${root} .polar-traveller span { --avatar: ${avatar} }`;
}

export async function firstFrame() {
  const css = await Promise.all([palette(false), palette(true)]);
  return '<style id="first-frame">' + css.join("") + "</style>";
}

// Re-encode only the sleeping poster. Its dimensions, alpha channel and full
// WebP fallback stay intact. Limit concurrent encoders on smaller build hosts.
export async function writePosters() {
  const inputs = (await readdir("public/images")).filter((name) =>
    /^(dark-)?nap-\d+\.webp$/.test(name),
  );
  for (const name of inputs) {
    await sharp("public/images/" + name)
      .avif({ quality: 70, effort: 6 })
      .toFile("out/images/" + name.replace(".webp", ".avif"));
  }
}

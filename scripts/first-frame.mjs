import sharp from "sharp";

// Only the initial HTML needs these previews. Keep them out of client JS and
// the React payload. The actual poster and avatar still load at full resolution.
async function preview(file, width) {
  const image = await sharp(`public/images/${file}.webp`)
    .resize(width)
    .avif({ quality: 48, effort: 6 })
    .toBuffer();
  return `url("data:image/avif;base64,${image.toString("base64")}")`;
}

async function palette(dark) {
  const prefix = dark ? "dark-" : "";
  const [asleep, awake, avatar] = await Promise.all([
    preview(prefix + "nap-400", 300),
    preview(prefix + "penguin-400", 210),
    preview(prefix + "penguin-switch", 76),
  ]);
  const root = dark ? "html.dark" : "html";
  return `
    ${root} .penguin picture {
      --nap-preview: ${asleep};
      --awake-preview: ${awake};
    }
    ${root} .polar-traveller span { --avatar-preview: ${avatar} }`;
}

export async function firstFrame() {
  const css = await Promise.all([palette(false), palette(true)]);
  return '<style id="first-frame">' + css.join("") + "</style>";
}

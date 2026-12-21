// Start the largest 3D download while Next hydrates the static homepage.
// The smaller chunks can wait so they don't compete with the hero and controls.
import { readFile, stat, writeFile } from "node:fs/promises";

const manifest = JSON.parse(
  await readFile(".next/react-loadable-manifest.json", "utf8"),
);
const scene = Object.entries(manifest).find(([name]) =>
  name.endsWith(" -> ./penguinScene"),
);
const files = scene?.[1].files.filter((file) => file.endsWith(".js"));
if (!files?.length) {
  console.warn("No 3D scene in Next's manifest. Using the normal dynamic import.");
} else {
  const chunks = await Promise.all(
    files.map(async (file) => {
      const href = "/_next/" + file;
      return { href, size: (await stat("out" + href)).size };
    }),
  );
  const [{ href }] = chunks.sort((a, b) => b.size - a.size);
  const html = await readFile("out/index.html", "utf8");
  if (!html.includes(`href="${href}"`)) {
    const hint = `<link rel="preload" as="script" fetchpriority="low" href="${href}">`;
    await writeFile("out/index.html", html.replace("</head>", hint + "</head>"));
  }
}

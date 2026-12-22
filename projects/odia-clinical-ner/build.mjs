import { build } from "esbuild";
import fs from "node:fs";
const dir = "dist";
fs.cpSync("static", dir, { recursive: true });
const families = ["plus-jakarta-sans", "fraunces", "noto-sans-oriya"];
let licenses = "";
for (const pkg of [
  "preact",
  "lucide-preact",
  ...families.map((f) => "@fontsource-variable/" + f),
])
  licenses +=
    pkg +
    "\n" +
    fs.readFileSync("node_modules/" + pkg + "/LICENSE", "utf8") +
    "\n\n";
fs.writeFileSync(dir + "/licenses.txt", licenses);
for (const f of families)
  fs.copyFileSync(
    "node_modules/@fontsource-variable/" +
      f +
      "/files/" +
      f +
      "-" +
      (f.startsWith("noto") ? "oriya" : "latin") +
      "-wght-normal.woff2",
    dir + "/" + f + ".woff2",
  );
await build({
  entryPoints: ["src/app.jsx"],
  bundle: true,
  format: "esm",
  jsx: "automatic",
  jsxImportSource: "preact",
  outfile: dir + "/app.js",
  minify: true,
  target: "es2020",
  external: ["*.woff2"],
}).catch(() => process.exit(1));

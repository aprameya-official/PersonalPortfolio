import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  appType: "mpa",
  resolve: {
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
      { find: /^react\/jsx-runtime$/, replacement: "preact/jsx-runtime" },
      { find: /^react\/jsx-dev-runtime$/, replacement: "preact/jsx-dev-runtime" },
      { find: /^react-dom(\/.*)?$/, replacement: "preact/compat$1" },
      { find: /^react$/, replacement: "preact/compat" },
    ],
  },
  build: {
    outDir: "out",
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
  },
  server: { port: 3000 },
  preview: { port: 3000 },
  plugins: [
    {
      name: "portfolio-dev-optics",
      apply: "serve",
      configureServer(server) {
        // Serve the HTML template for each page during development.
        server.middlewares.use((req, _res, next) => {
          if (req.headers.accept?.includes("text/html")) req.url = "/index.html";
          next();
        });
      },
      async transformIndexHtml(html, ctx) {
        if (!ctx.server) return html;
        const { render, paths } = await ctx.server.ssrLoadModule("/src/prerender.tsx");
        const requested = new URL(ctx.originalUrl || ctx.path, "http://localhost").pathname
          .replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
        const path = paths.includes(requested) ? requested : "/404";
        const { head, glass, markup } = await render(path);
        return html
          .replace("<title>Aprameya Pattnaik</title>", () => head)
          .replace("<!--glass-->", () => glass)
          .replace("<!--portfolio-->", () => markup);
      },
    },
  ],
});

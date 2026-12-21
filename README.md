# Aprameya Pattnaik · Developer portfolio

[![Aprameya Pattnaik — portfolio home in dark mode](portfolio-hero.png)](https://aprameya-portfolio.vercel.app/)

[Visit the live portfolio ↗](https://aprameya-portfolio.vercel.app/)

A personal site built with Preact, Vite, TypeScript and Tailwind CSS. Explore the [home page](src/app/(site)/page.tsx), [background](src/app/(site)/about/page.tsx) and [project gallery](src/app/(site)/projects/page.tsx).

<details>
<summary>Preview light mode</summary>

![Aprameya Pattnaik — portfolio home in light mode](portfolio-light.png)

</details>

## Run locally

Use Node.js 22.12+ or 24 and npm. Run these commands from the repository root.

~~~sh
npm ci
npm run dev
~~~

Open [localhost:3000](http://localhost:3000) and navigate to `/about` and `/projects`.

## Production build

~~~sh
npm run build
npm start
~~~

The build checks types, runs ESLint and renders static HTML in `out/` for Vercel. The home page includes the glass filters, styles and a theme-aware penguin preview. Preact adds interactions to the existing HTML. The Three.js scene loads separately and replaces the preview when the first frame is ready.

The contact form uses EmailJS. Use a mocked endpoint when testing submissions locally.

[License](LICENSE)

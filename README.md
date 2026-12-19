# Aprameya Pattnaik · Developer portfolio

[![Aprameya Pattnaik — portfolio home in dark mode](portfolio-hero.png)](https://aprameya-portfolio.vercel.app/)

[Visit the live portfolio ↗](https://aprameya-portfolio.vercel.app/)

A personal site built with Next.js, TypeScript and Tailwind CSS. Explore the [home page](src/app/(site)/page.tsx), [background](src/app/(site)/about/page.tsx) and [project gallery](src/app/(site)/projects/page.tsx).

<details>
<summary>Preview light mode</summary>

![Aprameya Pattnaik — portfolio home in light mode](portfolio-light.png)

</details>

## Run locally

Install Node.js and npm. From the repository root, run:

~~~sh
npm ci
npm run dev
~~~

Open [localhost:3000](http://localhost:3000) and navigate to `/about` and `/projects`. Use `npm run build` to check the production build.

## Configuration

Use [.example-env](.example-env) as a template for `.env.local`. The goals and donation views expect a compatible API at `NEXT_PUBLIC_BASEURL`. Those views depend on a separate service. Values prefixed with `NEXT_PUBLIC_` are visible to browsers, so keep secrets out of them.

[License](LICENSE)

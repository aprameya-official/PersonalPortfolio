import { renderToString } from "react-dom/server";
import GlassOptics from "./components/layouts/layout-main/GlassOptics";
import App from "./app/layout";
import { napFormats, posterSizes } from "./app/(site)/_modules/posters";
import { metadata as about } from "./app/(site)/about/page";
import { metadata as projects } from "./app/(site)/projects/page";

const pages = {
  "/": {
    title: "Aprameya Pattnaik · Software Developer",
    description:
      "Aprameya Pattnaik is a software developer at Politikos. He builds AI agents and retrieval-augmented generation (RAG) systems for client operations.",
  },
  "/about": about,
  "/projects": projects,
  "/404": {
    title: "Page not found · Aprameya Pattnaik",
    description: "This page is unavailable. Visit Aprameya Pattnaik’s portfolio.",
  },
};
export const paths = Object.keys(pages);

function PosterHints() {
  const [nap] = napFormats;
  return (
    <>
      {(["dark", "light"] as const).map((theme) => (
        <link
          key={theme}
          rel="preload"
          as="image"
          fetchPriority="high"
          type={nap.type}
          imageSrcSet={nap[theme]}
          imageSizes={posterSizes}
          media={`(prefers-color-scheme: ${theme}) and (prefers-reduced-motion: no-preference)`}
        />
      ))}
      <link
        rel="preload"
        as="font"
        type="font/woff2"
        href="/fonts/Manrope-name.woff2"
        media="(max-width: 529px)"
        crossOrigin="anonymous"
      />
    </>
  );
}

export async function render(path: keyof typeof pages) {
  const { title, description } = pages[path];
  const url = "https://aprameya-portfolio.vercel.app" + path;
  const missing = path === "/404";
  return {
    head: renderToString(
      <>
        {path === "/" && <PosterHints />}
        <title>{title}</title>
        <meta name="description" content={description} />
        {missing ? (
          <meta name="robots" content="noindex" />
        ) : (
          <>
            <link rel="canonical" href={url} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={url} />
            <meta property="og:type" content="website" />
            <meta property="og:locale" content="en_US" />
            <meta property="og:image" content="https://aprameya-portfolio.vercel.app/project-preview.png" />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content="1440" />
            <meta property="og:image:height" content="900" />
            <meta property="og:image:alt" content="Aprameya Pattnaik portfolio homepage preview" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content="https://aprameya-portfolio.vercel.app/project-preview.png" />
            <meta name="twitter:image:alt" content="Aprameya Pattnaik portfolio homepage preview" />
          </>
        )}
      </>,
    ),
    glass: missing ? "" : renderToString(await GlassOptics()),
    markup: renderToString(<App path={path} />),
  };
}

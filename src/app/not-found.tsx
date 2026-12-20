import Link from "next/link";

export default function NotFound() {
  return (
    <main className="portfolio-surface grid min-h-svh place-items-center p-5">
      <div className="max-w-sm text-center">
        <picture>
          <source
            media="(prefers-color-scheme: dark)"
            srcSet="/images/dark-penguin-640.webp"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src="/images/penguin-640.webp" width="640" height="512" />
        </picture>
        <h1 className="text-36 font-semibold">404 · Page not found</h1>
        <p className="text-gray leading-7 my-5">
          This link may be out of date. You can find my projects and contact
          details on the home page.
        </p>
        <Link href="/" className="action primary">
          Back to my portfolio →
        </Link>
      </div>
    </main>
  );
}

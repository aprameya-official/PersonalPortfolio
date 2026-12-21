import localFont from "next/font/local";
import type { Metadata } from "next";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import "./glass.css";

import type { ReactNode } from "react";
import Script from "next/script";

// Give the hero image priority over fonts. The CSS requests only faces in use.
const GeistSans = localFont({
  src: "../../public/fonts/Geist-ui.woff2",
  variable: "--font-geist-sans",
  fallback: ["Geist Extended", "sans-serif"],
  weight: "100 900",
  preload: false,
});
const GeistMono = localFont({
  src: "../../public/fonts/GeistMono-ui.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  adjustFontFallback: false,
  fallback: ["Geist Mono Extended", "ui-monospace", "monospace"],
  preload: false,
});
export const metadata: Metadata = {
  metadataBase: new URL("https://aprameya-portfolio.vercel.app"),

  title: "Aprameya Pattnaik",
  description:
    "Aprameya Pattnaik is a software developer at Politikos who builds AI agents, retrieval systems and developer tools with Python and TypeScript.",
  alternates: {
    canonical: "https://aprameya-portfolio.vercel.app",
  },
  openGraph: {
    url: "https://aprameya-portfolio.vercel.app",
    title: "Aprameya Pattnaik",
    description:
      "Aprameya Pattnaik is a software developer at Politikos who builds AI agents, retrieval systems and developer tools with Python and TypeScript.",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aprameya Pattnaik",
    description:
      "Aprameya Pattnaik is a software developer at Politikos who builds AI agents, retrieval systems and developer tools with Python and TypeScript.",
  },

  authors: [
    {
      name: "Aprameya Pattnaik",
    },
  ],
  keywords: [
    "Portfolio",
    "ReactJS",
    "NextJS",
    "Web Developer",
    "Software Engineer",
    "Aprameya Pattnaik",
  ],
  icons: {
    icon: "/icons/ap.svg",
    shortcut: "/icons/ap.svg",
    apple: "/icons/favicon/apple-icon-180x180.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link
          rel="apple-touch-icon"
          sizes="57x57"
          href="/icons/favicon/apple-icon-57x57.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="60x60"
          href="/icons/favicon/apple-icon-60x60.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="72x72"
          href="/icons/favicon/apple-icon-72x72.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="76x76"
          href="/icons/favicon/apple-icon-76x76.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="114x114"
          href="/icons/favicon/apple-icon-114x114.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="120x120"
          href="/icons/favicon/apple-icon-120x120.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="144x144"
          href="/icons/favicon/apple-icon-144x144.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="152x152"
          href="/icons/favicon/apple-icon-152x152.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/icons/favicon/apple-icon-180x180.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href="/icons/favicon/android-icon-192x192.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/icons/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="96x96"
          href="/icons/favicon/favicon-96x96.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/icons/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/icons/favicon/manifest.json" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta
          name="msapplication-TileImage"
          content="/icons/favicon/ms-icon-144x144.png"
        />
        <script
          id="theme-bootstrap"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
                // Enable SVG backdrop displacement only in engines that render it.
                if ('chrome' in window && window.CSS && CSS.supports('backdrop-filter', 'url(#glass-pill)')) {
                  document.documentElement.classList.add('glass-optics');
                }
                // A cached poster can finish before React starts. Watch its
                // native load event so a partial image never replaces the preview.
                if (document.getElementById('first-frame')) {
                  var root = document.documentElement;
                  root.classList.add('has-first-frame', 'poster-pending');
                  document.addEventListener('load', function reveal(event) {
                    var img = event.target;
                    if (!(img instanceof HTMLImageElement) || !img.classList.contains('penguin-fallback')) return;
                    if (img.currentSrc.includes('/dark-') !== root.classList.contains('dark')) return;
                    root.classList.remove('poster-pending');
                    document.removeEventListener('load', reveal, true);
                  }, true);
                }
                var color = document.createElement('meta');
                color.name = 'theme-color';
                color.content = document.documentElement.classList.contains('dark') ? '#10141b' : '#f6f8fc';
                document.head.appendChild(color);
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased overflow-x-hidden`}
      >
        <div className="bg-primary min-h-screen">{children}</div>
        {/* Queue the page view now. Fetch analytics after the page has loaded. */}
        <Script id="analytics-init">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BHL50EQXC8');`}
        </Script>
        <Script
          strategy="lazyOnload"
          src="https://www.googletagmanager.com/gtag/js?id=G-BHL50EQXC8"
        />
      </body>
    </html>
  );
}

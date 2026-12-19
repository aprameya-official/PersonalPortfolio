import type { Metadata } from "next";
import "./globals.css";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const geist = localFont({src:"./fonts/GeistVF.woff", weight:"100 900", display:"swap"});

export const metadata: Metadata = {
  metadataBase: new URL("https://aprameya-portfolio.vercel.app"),

  title: "Aprameya Pattnaik",
  description: "Software developer at Politikos building AI agents and retrieval systems with Python, FastAPI, TypeScript and Next.js. Open source contributor based in Hyderabad.",
  alternates: {
    canonical: "https://aprameya-portfolio.vercel.app",
  },
  openGraph: {
    url: "https://aprameya-portfolio.vercel.app",
    title: "Aprameya Pattnaik",
    description: "Software developer at Politikos building AI agents and retrieval systems with Python, FastAPI, TypeScript and Next.js. Open source contributor based in Hyderabad.",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aprameya Pattnaik",
    description: "Software developer at Politikos building AI agents and retrieval systems with Python, FastAPI, TypeScript and Next.js. Open source contributor based in Hyderabad.",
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
    icon: "/icons/myicon.png",
    shortcut: "/icons/myicon.png",
    apple: "/icons/myicon.png",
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
        <link rel="apple-touch-icon" sizes="57x57" href="/icons/favicon/apple-icon-57x57.png" />
        <link rel="apple-touch-icon" sizes="60x60" href="/icons/favicon/apple-icon-60x60.png" />
        <link rel="apple-touch-icon" sizes="72x72" href="/icons/favicon/apple-icon-72x72.png" />
        <link rel="apple-touch-icon" sizes="76x76" href="/icons/favicon/apple-icon-76x76.png" />
        <link rel="apple-touch-icon" sizes="114x114" href="/icons/favicon/apple-icon-114x114.png" />
        <link rel="apple-touch-icon" sizes="120x120" href="/icons/favicon/apple-icon-120x120.png" />
        <link rel="apple-touch-icon" sizes="144x144" href="/icons/favicon/apple-icon-144x144.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/favicon/apple-icon-152x152.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/favicon/apple-icon-180x180.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/favicon/android-icon-192x192.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon/favicon-16x16.png" />
        <link rel="manifest" href="/icons/favicon/site.webmanifest" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta name="msapplication-TileImage" content="/icons/favicon/ms-icon-144x144.png" />
        <meta name="theme-color" content="#ffffff" />

        <script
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
              })();
            `,
          }}
        />
      </head>
      <body className={`${geist.className} antialiased overflow-x-hidden`}>
        <div className="min-h-screen">
          {children}
        </div>
      </body>

      <GoogleAnalytics gaId="G-BHL50EQXC8" />
    </html>
  );
}

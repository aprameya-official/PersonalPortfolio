import React from "react";
import Content from "./_modules";
import type { Metadata } from "next";

const TITLE = "About - Aprameya Pattnaik";
const DESC =
  "I’m Aprameya Pattnaik, a software developer at Politikos. Here’s how I got started and what I work on now.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: {
    canonical: "https://aprameya-portfolio.vercel.app/about",
  },
  openGraph: {
    url: "https://aprameya-portfolio.vercel.app/about",
    title: TITLE,
    description: DESC,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
  },
};

const Page = () => {
  return <Content />;
};

export default Page;

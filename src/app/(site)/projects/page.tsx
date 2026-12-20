import type { Metadata } from "next";
import Content from "./_modules";

const TITLE = "Projects - Aprameya Pattnaik";
const DESC =
  "Explore Aprameya Pattnaik’s developer tools and web applications, with live demos, technical details and source code.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: {
    canonical: "https://aprameya-portfolio.vercel.app/projects",
  },
  openGraph: {
    url: "https://aprameya-portfolio.vercel.app/projects",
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

const page = () => {
  return <Content />;
};

export default page;

import type { Metadata } from "next";
import Content from "./_modules";

const TITLE = "Projects - Aprameya Pattnaik";
const DESC =
  "Try ZapCODE, ATS Precision, TextCraft Pro and SmartBookmark, or browse the code behind my projects.";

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

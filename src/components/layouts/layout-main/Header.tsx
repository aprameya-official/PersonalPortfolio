import { Img } from "@/components/elements";
import Link from "next/link";
import { useEffect, useState } from "react";
import NavMobile from "./NavMobile";
import NavDesktop from "./NavDesktop";

export const LINK_LIST = [
  {
    title: "home",
    linkTo: "/#home",
  },
  {
    title: "projects",
    linkTo: "/#projects",
  },
  {
    title: "skills",
    linkTo: "/#skills",
  },
  {
    title: "about",
    linkTo: "/#about",
  },
  {
    title: "education",
    linkTo: "/#education",
  },
  {
    title: "contacts",
    linkTo: "/#contacts",
  },
];

const Header = () => {
  const [activeSection, setActiveSection] = useState("");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
  }, []);

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    setIsDark(dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Private browsing can disable storage.
    }
  };

  useEffect(() => {
    const sections = document.querySelectorAll("section");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.id;
            setActiveSection(sectionId);
          }
        });
      },
      {
        rootMargin: "-15% 0px -65% 0px",
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  return (
    <header className="flex flex-row items-center justify-between container sticky top-0 z-50 h-[5rem] site-header">
      <Link href="/" scroll>
        <span
          className="flex flex-col items-center relative"
          style={{ marginTop: 0 }}
        >
          {/* Professional logo, no circle container */}
          <Img
            src="/icons/ap.svg"
            alt="Aprameya Pattnaik Logo"
            height="96"
            width="96"
            className="object-contain h-14 w-14 md:h-16 md:w-16 my-auto"
          />
        </span>
      </Link>
      <NavDesktop activeSection={activeSection} />
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleTheme}
          className="day-switch"
          aria-label="Dark mode"
          role="switch"
          aria-checked={isDark}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <span className="mode-rail" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
            </svg>
            <svg viewBox="0 0 24 24">
              <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />
              <path d="M17 3v6m-3-3h6" />
            </svg>
          </span>
        </button>
        <NavMobile activeSection={activeSection} />
      </div>
    </header>
  );
};

export default Header;

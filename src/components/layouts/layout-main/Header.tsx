import { usePathname } from "next/navigation";
import { penguinCue } from "@/utils/penguinCue";
import JumpMenu from "./JumpMenu";
import PolarSwitch from "./PolarSwitch";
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
    title: "contact",
    linkTo: "/#contacts",
  },
];

const Header = () => {
  const pathname = usePathname();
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
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#10141b" : "#f6f8fc");
    penguinCue(dark ? "night" : "day");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Private browsing can disable storage.
    }
  };

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection(pathname.split("/")[1]);
      return;
    }
    // The guide occupies a separate lane below the header on phones.
    // Observe a horizontal reading line in pixels, including after rotation.
    const sections = document.querySelectorAll<HTMLElement>(
      "#home, .portfolio-story > section",
    );
    let observer: IntersectionObserver;
    function watch() {
      observer?.disconnect();
      const landscape = innerWidth >= 600 && innerHeight <= 540;
      const line = Math.min(
        innerHeight - 1,
        Math.round(
          Math.max(
            innerHeight * 0.35,
            innerWidth < 1024
              ? (landscape ? 42 : 112) +
                  Math.min(
                    180,
                    innerWidth * 0.368,
                    Math.max(106, innerHeight * 0.256),
                  )
              : 96,
          ),
        ),
      );
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const id = entry.target.id;
            setActiveSection(
              id === "hacktoberfest"
                ? "projects"
                : id === "my-fun-facts"
                  ? "about"
                  : id,
            );
          }
        },
        {
          rootMargin:
            "-" + line + "px 0px -" + (innerHeight - line - 1) + "px 0px",
        },
      );
      sections.forEach((section) => observer.observe(section));
    }
    watch();
    window.addEventListener("resize", watch);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, [pathname]);

  return (
    <header className="flex flex-row items-center justify-between container sticky top-0 z-50 h-[5rem] site-header">
      <span className="reading-progress" aria-hidden="true" />
      <Link
        href="/#home"
        className="brand"
        aria-label="Aprameya Pattnaik, home"
      >
        <svg
          aria-hidden="true"
          width="38"
          height="28"
          viewBox="12 30 104 68"
          fill="currentColor"
        >
          <path d="M14 96 50 32h22v64H56V52L32 96ZM76 32h12a23 23 0 0 1 0 46H76V63h12a8 8 0 0 0 0-16H76Z" />
          <path fill="rgb(var(--accent-rgb))" d="m38 96 14-25v25Z" />
        </svg>
        <span>
          aprameya<b>_</b>
        </span>
      </Link>
      <NavDesktop activeSection={activeSection} />
      <div className="header-tools">
        <JumpMenu />
        <button
          type="button"
          onClick={toggleTheme}
          className="day-switch"
          aria-label="Dark mode"
          role="switch"
          aria-checked={isDark}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <PolarSwitch />
        </button>
        <NavMobile activeSection={activeSection} />
      </div>
    </header>
  );
};

export default Header;

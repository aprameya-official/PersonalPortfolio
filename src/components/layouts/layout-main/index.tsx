"use client";
import { ReactNode, useEffect } from "react";
import GlassOptics from "./GlassOptics";
import Header from "./Header";
import Footer, { SOCIALS } from "./Footer";
import Icon from "@/components/elements/Icon";

interface Props {
  children: ReactNode;
}
const LayoutMain = ({ children }: Props) => {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let targets: HTMLElement[] = [];
    let x = 0,
      y = 0;
    const reset = (target: HTMLElement) => {
      target.style.removeProperty("--shine-x");
      target.style.removeProperty("--shine-y");
    };
    function clear() {
      targets.forEach(reset);
      targets = [];
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function reflect(event: PointerEvent) {
      if (!motion.matches || !(event.target instanceof Element)) return;
      if (event.pointerType === "touch" && event.type !== "pointerdown") return;
      const control = event.target.closest<HTMLElement>(
        ".action, .day-switch, .jump-key, .nav-link, .life-controls button:not([aria-current]), .site-header nav button[aria-expanded], .tech-mark, .social-rail, .liquid, dialog button, #contacts input, #contacts textarea, .portrait-frame",
      );
      const bar = event.target.closest<HTMLElement>("dialog, .site-header");
      if (!control && !bar && !targets.length) return;
      const next = [bar, control].filter((el): el is HTMLElement => !!el);
      for (const el of targets) if (!next.includes(el)) reset(el);
      targets = next;
      x = event.clientX;
      y = event.clientY;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          const boxes = targets.map((el) => el.getBoundingClientRect());
          targets.forEach((el, i) => {
            const box = boxes[i];
            if (!box.width || !box.height) return;
            el.style.setProperty(
              "--shine-x",
              ((100 * (x - box.left)) / box.width).toFixed(1) + "%",
            );
            el.style.setProperty(
              "--shine-y",
              ((100 * (y - box.top)) / box.height).toFixed(1) + "%",
            );
          });
        });
    }
    function release(event: PointerEvent) {
      if (event.pointerType === "touch") clear();
    }
    document.addEventListener("pointermove", reflect);
    document.addEventListener("pointerdown", reflect);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", clear);
    document.documentElement.addEventListener("pointerleave", clear);
    motion.addEventListener("change", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", reflect);
      document.removeEventListener("pointerdown", reflect);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", clear);
      document.documentElement.removeEventListener("pointerleave", clear);
      motion.removeEventListener("change", clear);
    };
  }, []);
  return (
    <div className="portfolio-surface relative min-h-screen">
      <GlassOptics />
      <a className="skip-link action" href="#main">
        Skip to content
      </a>
      <nav
        aria-label="Social profiles"
        className="hidden h-[311px] max-h-[90vh] xl:flex flex-col items-center fixed top-0 left-[2rem] z-10 px-4"
      >
        <div className="flex-1 w-[1px] h-full bg-gray mb-4"></div>
        <div className="social-rail flex flex-col items-center gap-6 px-3 py-4 rounded-full">
          {SOCIALS.map((x, i) => (
            <a
              key={i}
              href={x.linkTo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon
                src={x.icon}
                alt={x.name}
                width="24"
                height="24"
                className="hover:scale-110 transition-all ease-out"
              />
            </a>
          ))}
        </div>
      </nav>
      <Header />
      <main tabIndex={-1} id="main">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default LayoutMain;

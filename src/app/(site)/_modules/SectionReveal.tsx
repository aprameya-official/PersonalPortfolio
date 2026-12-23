import { useEffect } from "react";

export default function SectionReveal({ id }: { id: string }) {
  useEffect(() => {
    const root = document.getElementById(id);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || !("IntersectionObserver" in window)) return;
    const mobile = matchMedia("(max-width: 1023px)");
    const scrollDriven =
      CSS.supports("animation-timeline: view(block 0px)") &&
      CSS.supports("animation-range: cover 0% cover 18svh");
    let items: HTMLElement[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (!entry.isIntersecting) {
            // Never fade out a restored scroll position or a visible heading.
            if (entry.boundingClientRect.top >= innerHeight)
              el.classList.add("waiting");
            continue;
          }
          observer.unobserve(el);
          if (!el.classList.contains("waiting")) continue;
          el.classList.remove("waiting");
          // Skip the cascade on fast jumps and when following a keyboard focus.
          if (
            entry.boundingClientRect.top < innerHeight * 0.45 ||
            el.matches(":focus-within")
          )
            continue;
          el.style.setProperty("--delay", Math.min(order++, 3) * 55 + "ms");
          el.classList.add("in-view");
        }
      },
      { rootMargin: "0px 0px -16px 0px" },
    );
    // Read geometry from the observer's layout snapshot. Distant sections
    // stay untouched until the reader is within one short scroll of them.
    const prepare = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        prepare.disconnect();
        const belowFold = entry.boundingClientRect.top >= innerHeight;
        // Animate the picture and copy independently on phones. Keep the
        // article itself stationary for the penguin's reading position.
        const articles = mobile.matches
          ? "article:not(.project-entry), .project-entry > a, .project-entry > div"
          : "article";
        items = Array.from(
          root.querySelectorAll<HTMLElement>(
            `h2:not(.project-title), ${articles}, #skills dl > div, .credential, .bio-layout, #education ol li, #contacts form, #hacktoberfest > div:last-child, .life-slider, .timeline li`,
          ),
        );
        for (const el of items) {
          if (mobile.matches && scrollDriven) {
            el.classList.add("scroll-reveal");
            continue;
          }
          if (belowFold) el.classList.add("waiting");
          observer.observe(el);
        }
      },
      { rootMargin: "0px 0px 340px" },
    );

    function clear() {
      prepare.disconnect();
      observer.disconnect();
      items.forEach((el) => {
        el.classList.remove("waiting", "in-view", "scroll-reveal");
        el.style.removeProperty("--delay");
      });
    }
    const start = () => {
      clear();
      if (!reduced.matches) prepare.observe(root);
    };
    start();
    reduced.addEventListener("change", start);
    mobile.addEventListener("change", start);
    return () => {
      reduced.removeEventListener("change", start);
      mobile.removeEventListener("change", start);
      clear();
    };
  }, [id]);
  return null;
}

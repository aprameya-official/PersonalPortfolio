import { useEffect, useRef } from "react";

const lenses = [
  { id: "bar", width: 0, height: 64, depth: 28 },
  { id: "pill", width: 148, height: 48, depth: 17 },
  { id: "key", width: 86, height: 42, depth: 13 },
  { id: "round", width: 42, height: 42, depth: 11 },
  { id: "rail", width: 48, height: 152, depth: 14 },
];

export default function GlassOptics() {
  const defs = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = defs.current;
    const surface = svg?.parentElement;
    const bar = surface?.querySelector<HTMLElement>(".glass-border");
    // Engines without SVG backdrop displacement use the CSS frost and rims.
    if (
      !svg ||
      !surface ||
      !bar ||
      !("chrome" in window) ||
      !("OffscreenCanvas" in window) ||
      !("Worker" in window) ||
      !CSS.supports("backdrop-filter", "url(#glass-bar)")
    )
      return;

    const images = svg.querySelectorAll("feImage");
    // Keep the CSS frost if the browser blocks dedicated workers.
    let worker: Worker;
    try {
      worker = new Worker(new URL("./glass.worker.ts", import.meta.url));
    } catch {
      return;
    }
    let requested = 0;
    worker.onmessage = ({
      data,
    }: MessageEvent<{ width: number; maps: string[] }>) => {
      if (data.width !== requested || !data.maps.every(Boolean)) return;
      data.maps.forEach((src, i) => {
        if (images[i].getAttribute("href") !== src)
          images[i].setAttribute("href", src);
      });
      surface.classList.add("glass-optics");
    };
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.borderBoxSize[0].inlineSize);
      if (!width || width === requested) return;
      requested = width;
      worker.postMessage({ width, lenses });
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      worker.terminate();
      surface.classList.remove("glass-optics");
    };
  }, []);
  return (
    <svg
      ref={defs}
      width="0"
      height="0"
      className="absolute pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        {lenses.map(({ id, depth }) => (
          <filter
            key={id}
            id={"glass-" + id}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="offsets"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="offsets"
              xChannelSelector="R"
              yChannelSelector="G"
              scale={depth}
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

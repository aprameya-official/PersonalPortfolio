import { useEffect, useRef } from "react";

const lenses = [
  { id: "pill", width: 148, height: 48, depth: 26 },
  { id: "key", width: 86, height: 42, depth: 20 },
  { id: "round", width: 42, height: 42, depth: 17 },
  { id: "rail", width: 48, height: 152, depth: 14 },
];

export default function GlassOptics() {
  const defs = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = defs.current;
    const surface = svg?.parentElement;
    // Engines without SVG backdrop displacement use the CSS frost and rims.
    if (
      !svg ||
      !surface ||
      !("chrome" in window) ||
      !("OffscreenCanvas" in window) ||
      !("Worker" in window) ||
      !CSS.supports("backdrop-filter", "url(#glass-pill)")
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
    // Each pill uses a fixed map. Resizing the page needs no new textures.
    worker.onmessage = ({ data }: MessageEvent<string[]>) => {
      worker.terminate();
      if (data.length !== images.length || !data.every(Boolean)) return;
      data.forEach((src, i) => images[i].setAttribute("href", src));
      surface.classList.add("glass-optics");
    };
    worker.postMessage(lenses);
    return () => {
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

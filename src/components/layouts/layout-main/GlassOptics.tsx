import { useEffect, useRef } from "react";

// Trace a ray through a rounded glass edge (air to glass, n = 1.5).
// Red/green store the sampling offset. The flat centre has no offset.
// Precompute the cross section once per size, never during scrolling.
function lensMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  const map = context.createImageData(width, height);
  const radius = Math.min(width, height) / 2;
  const bevel = radius * 0.42;
  // A capsule's straight run repeats one pixel per row. Copy its packed
  // RGBA value without re-tracing every pixel across a wide header.
  const pixels = new Uint32Array(map.data.buffer);
  const middle = Math.ceil(radius);
  const profile = Array.from({ length: 256 }, (_, i) => {
    const slope = i / 255;
    const incident = Math.asin(slope);
    const refracted = Math.asin(slope / 1.5);
    const thickness = 0.65 + 0.35 * Math.cos(incident);
    return 127 * thickness * Math.tan(incident - refracted);
  });
  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - Math.max(radius, Math.min(height - radius, y + 0.5));
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5));
      const distance = Math.hypot(dx, dy);
      const edge = Math.max(0, Math.min(1, (radius - distance) / bevel));
      const bend = profile[Math.round((1 - edge) * 255)] / (distance || 1);
      const i = 4 * (y * width + x);
      map.data[i] = 128 - dx * bend;
      map.data[i + 1] = 128 - dy * bend;
      map.data[i + 3] = 255;
      if (x === middle && width > 2 * middle + 1) {
        const start = y * width + x;
        pixels.fill(pixels[start], start + 1, (y + 1) * width - middle);
        x = width - middle - 1;
      }
    }
  }
  context.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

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
      !("requestIdleCallback" in window) ||
      !CSS.supports("backdrop-filter", "url(#glass-bar)")
    )
      return;

    const images = svg.querySelectorAll("feImage");
    let idle = 0;
    let lastWidth = 0;
    const update = (w: number) => {
      if (!w || w === lastWidth) return;
      for (const [i, lens] of lenses.entries()) {
        if (lens.width && lastWidth) continue;
        const src = lensMap(lens.width || w, lens.height);
        if (!src) return;
        images[i].setAttribute("href", src);
      }
      lastWidth = w;
      surface.classList.add("glass-optics");
    };
    // CSS handles the first paint. Install the displacement maps between
    // frames without forcing another layout during a resize.
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.borderBoxSize[0].inlineSize);
      cancelIdleCallback(idle);
      idle = requestIdleCallback(() => update(width), { timeout: 500 });
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      cancelIdleCallback(idle);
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

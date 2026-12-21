import sharp from "sharp";

const lenses = [
  { id: "pill", width: 148, height: 48, depth: 26 },
  { id: "key", width: 86, height: 42, depth: 20 },
  { id: "round", width: 42, height: 42, depth: 17 },
  { id: "rail", width: 48, height: 152, depth: 14 },
];

// Trace a ray through a rounded glass edge (air to glass, n = 1.5).
// Red/green store the sampling offset. The flat centre has no offset.
// Precompute the cross section once per size, never during scrolling.
async function lensMap(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  const radius = Math.min(width, height) / 2;
  const bevel = radius * 0.42;
  // A capsule's straight run repeats one pixel per row. Copy its packed
  // RGBA value without re-tracing every pixel across a pill.
  const pixels = new Uint32Array(data.buffer);
  const middle = Math.ceil(radius);
  const profile = Array.from({ length: 256 }, (_, i) => {
    const slope = i / 255;
    const incident = Math.asin(slope);
    const refracted = Math.asin(slope / 1.5);
    const thickness = 0.65 + 0.35 * Math.cos(incident);
    // At grazing angles the polished rim reflects more of the scene than
    // it transmits. Reverse the sample direction there to fold a narrow
    // strip of the surrounding page back into the edge of the lens.
    const rim = Math.max(0, (slope - 0.66) / 0.34);
    const reflection = rim * rim * (3 - 2 * rim);
    const bend = thickness * Math.tan(incident - refracted);
    return 127 * ((1 - reflection) * bend - reflection);
  });
  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - Math.max(radius, Math.min(height - radius, y + 0.5));
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5));
      const distance = Math.hypot(dx, dy);
      const edge = Math.max(0, Math.min(1, (radius - distance) / bevel));
      const bend = profile[Math.round((1 - edge) * 255)] / (distance || 1);
      const i = 4 * (y * width + x);
      data[i] = 128 - dx * bend;
      data[i + 1] = 128 - dy * bend;
      data[i + 3] = 255;
      if (x === middle && width > 2 * middle + 1) {
        const start = y * width + x;
        pixels.fill(pixels[start], start + 1, (y + 1) * width - middle);
        x = width - middle - 1;
      }
    }
  }
  const map = await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toBuffer();
  return "data:image/webp;base64," + map.toString("base64");
}

// These four textures never change with the viewport. Bake them into the
// static document so the first paint can use the same lenses as later frames.
export default async function GlassOptics() {
  const maps = await Promise.all(
    lenses.map(({ width, height }) => lensMap(width, height)),
  );
  return (
    <svg
      width="0"
      height="0"
      className="absolute pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        {lenses.map(({ id, depth }, i) => (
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
              href={maps[i]}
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

// Trace a ray through a rounded glass edge (air to glass, n = 1.5).
// Red/green store the sampling offset. The flat centre has no offset.
// Precompute the cross section once per size, never during scrolling.
async function lensMap(width: number, height: number) {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) return;
  const map = context.createImageData(width, height);
  const radius = Math.min(width, height) / 2;
  const bevel = radius * 0.42;
  // A capsule's straight run repeats one pixel per row. Copy its packed
  // RGBA value without re-tracing every pixel across a pill.
  const pixels = new Uint32Array(map.data.buffer);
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
  const blob = await canvas.convertToBlob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

self.onmessage = async ({
  data,
}: MessageEvent<{ width: number; height: number }[]>) => {
  const maps = await Promise.all(
    data.map(({ width, height }) => lensMap(width, height)),
  );
  self.postMessage(maps);
};

export {};

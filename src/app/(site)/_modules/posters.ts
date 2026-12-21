export const posterSizes =
  "(max-width: 450px) calc(95vw - 28px), (max-width: 1023px) 400px, 528px";

const widths = [400, 640, 800, 1054];
function sources(prefix: string, format: string) {
  return widths
    .map((width) => `/images/${prefix}nap-${width}.${format} ${width}w`)
    .join(", ");
}

// Production adds AVIF at the same dimensions. Keep the original WebP files
// for development and browsers that skip the AVIF sources.
export const napFormats = (import.meta.env.PROD ? ["avif", "webp"] : ["webp"]).map(
  (format) => ({
    type: "image/" + format,
    light: sources("", format),
    dark: sources("dark-", format),
  }),
);

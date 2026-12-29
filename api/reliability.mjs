// Only categorical signals. Suppress duplicate warnings within a warm instance.
const last = new Map();
function record(site, kind) {
  if (site !== "same-origin" || !["asset","runtime","promise"].includes(kind)) return 400;
  const now = Date.now();
  if (now - (last.get(kind) || 0) >= 60000) {
    last.set(kind, now);
    console.warn("client_fault category=" + kind);
  }
  return 204;
}

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = req.method === "POST"
    ? record(req.headers["sec-fetch-site"],req.headers["x-client-fault"]) : 405;
  res.end();
}

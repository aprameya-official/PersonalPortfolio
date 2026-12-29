// Never send document content, account data, paths, messages or stack traces.
import "./reliability.css";

const offlineCopy = "You’re offline. External projects and the contact form need a connection.";
const reported = new Set();
let notice;
let expiry;
function report(kind) {
  if (!navigator.onLine || reported.has(kind)) return;
  reported.add(kind);
  fetch("/api/reliability", {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
    cache: "no-store", redirect: "error", keepalive: true,
    headers: { "X-Client-Fault": kind },
  }).catch(() => {});
}

function show(message, retry = false) {
  clearTimeout(expiry);
  notice?.remove();
  notice = document.createElement("aside");
  notice.className = "network-advisory";
  notice.setAttribute("aria-label", "Connection status");
  const copy = document.createElement("span");
  copy.setAttribute("role", "status");
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.textContent = "Dismiss";
  dismiss.onclick = () => notice.remove();
  notice.append(copy);
  if (retry) {
    const reload = document.createElement("button");
    reload.type = "button";
    reload.textContent = "Reload";
    reload.onclick = () => {
      if (window.confirm("Reload this page? Unsaved edits could be lost.")) location.reload();
    };
    notice.append(reload);
  }
  notice.append(dismiss);
  document.body.append(notice);
  copy.textContent = message;
}

function offline() { show(offlineCopy); }
function online() {
  show("Back online. You can retry your message.");
  expiry = setTimeout(() => notice.remove(), 5000);
}
function assetFailed() {
  if (!navigator.onLine) return offline();
  report("asset");
  show("Part of the page couldn’t load. Save your work before reloading.", true);
}
if (typeof window !== "undefined") {
  window.addEventListener("offline", offline);
  window.addEventListener("online", online);
  window.addEventListener("vite:preloadError", assetFailed);
  window.addEventListener("error", event => {
    if (event.target instanceof HTMLScriptElement && event.target.src &&
        new URL(event.target.src).origin === location.origin) return assetFailed();
    if (event.error?.name === "ChunkLoadError") return assetFailed();
    if (event.error && event.error.name !== "AbortError") report("runtime");
  }, true);
  window.addEventListener("unhandledrejection", event => {
    if (event.reason?.name === "ChunkLoadError") return assetFailed();
    if (event.reason?.name !== "AbortError") report("promise");
  });
  if (!navigator.onLine) {
    if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", offline, { once: true });
    else offline();
  }
}

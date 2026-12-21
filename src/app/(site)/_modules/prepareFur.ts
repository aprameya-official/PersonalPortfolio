import type { Fur } from "./penguinFur";

// Run while the renderer downloads. Never hold up the scene indefinitely if
// the browser blocks workers, the request fails or the component unmounts.
export function prepareFur(signal: AbortSignal, scene: Promise<unknown>) {
  return new Promise<Fur | undefined>((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./penguinFur.worker.ts", import.meta.url));
    } catch {
      resolve(undefined);
      return;
    }

    let done = false;
    let timeout: number | undefined;
    function finish(result?: Fur) {
      if (done) return;
      done = true;
      worker.terminate();
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      resolve(result);
    }
    const cancel = () => finish();
    // Keep using the worker while the renderer downloads, even on slow links.
    // Once the scene needs the coat, bound any extra wait before local generation.
    scene.then(() => {
      if (!done) timeout = window.setTimeout(cancel, 600);
    }, cancel);
    signal.addEventListener("abort", cancel, { once: true });
    worker.onmessage = (event: MessageEvent<Fur>) => finish(event.data);
    worker.onmessageerror = cancel;
    worker.onerror = (event) => {
      event.preventDefault();
      cancel();
    };
  });
}

import type { Fur } from "./penguinFur";

// Run while the renderer downloads. Never hold up the scene indefinitely if
// the browser blocks workers, the request fails or the component unmounts.
export function prepareFur(signal: AbortSignal) {
  return new Promise<Fur | undefined>((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./penguinFur.worker.ts", import.meta.url));
    } catch {
      resolve(undefined);
      return;
    }

    function finish(result?: Fur) {
      worker.terminate();
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      resolve(result);
    }
    const cancel = () => finish();
    const timeout = setTimeout(cancel, 3000);
    signal.addEventListener("abort", cancel, { once: true });
    worker.onmessage = (event: MessageEvent<Fur>) => finish(event.data);
    worker.onmessageerror = cancel;
    worker.onerror = (event) => {
      event.preventDefault();
      cancel();
    };
  });
}

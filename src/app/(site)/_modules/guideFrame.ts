// Both loops use requestAnimationFrame. If the renderer was queued first,
// let it consume this frame's pending layout before posing the feet.
export const guideFrame = new WeakMap<HTMLElement, (now: number) => void>();

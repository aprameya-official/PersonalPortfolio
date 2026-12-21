// Layout and WebGL share an animation frame. The scene can flush a pending
// layout before posing the paws, whichever callback the browser runs first.
export const guideFrame = new WeakMap<
  HTMLElement,
  {
    flush: (now: number) => void;
    nearest: string;
    skill: string;
    proximity: number;
  }
>();

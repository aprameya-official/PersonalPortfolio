// Layout and WebGL share an animation frame. The scene can flush a pending
// layout before posing the paws, whichever callback the browser runs first.
export type GuideFrame = {
  flush: (now: number) => void;
  nearest: string;
  skill: string;
  proximity: number;
  pathX: number;
  pathY: number;
  unit: number;
  heading: number;
  aimX: number | undefined;
  aimY: number | undefined;
  anchorLeft: number;
  anchorTop: number;
};

export const guideFrame = new WeakMap<HTMLElement, GuideFrame>();

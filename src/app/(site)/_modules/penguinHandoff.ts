// Proximity follows the scroll route. Bound the two physical motions in
// seconds as well, so a wheel flick or a link jump cannot skip the handoff.
export function createHandoff() {
  const prop = {
    section: "",
    progress: 0,
    moving: false,
    update(next: string, proximity: number, dt: number, still: boolean) {
      if (still) {
        prop.section = next;
        prop.progress = proximity;
        prop.moving = false;
        return;
      }
      let remaining = dt;
      if (next !== prop.section) {
        const stow = prop.progress * 0.27;
        prop.progress = Math.max(0, prop.progress - remaining / 0.27);
        if (remaining < stow) {
          prop.moving = true;
          return;
        }
        remaining -= stow;
        prop.section = next;
        prop.progress = 0;
      }
      prop.progress = Math.min(
        prop.progress + remaining / 0.34,
        Math.max(prop.progress - remaining / 0.27, proximity),
      );
      prop.moving = prop.progress !== proximity;
    },
  };
  return prop;
}

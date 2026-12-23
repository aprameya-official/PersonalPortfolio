// Follow the middle of the page below the pinned guide. Keep the current
// card through the gutter until the next one is clearly closer.
export function readingProject(
  cards: readonly { top: number; bottom: number }[],
  current: number,
  top: number,
  bottom: number,
) {
  const middle = (top + bottom) / 2;
  let best = -1;
  let distance = (bottom - top) * 0.18;
  cards.forEach((card, index) => {
    const gap = Math.max(0, card.top - middle, middle - card.bottom);
    const score = gap - (index === current ? 24 : 0);
    if (score < distance) {
      best = index;
      distance = score;
    }
  });
  return best;
}

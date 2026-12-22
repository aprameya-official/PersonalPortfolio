export type SearchResult = { id: string; title: string; card?: HTMLElement };

function normalise(value: string) {
  return value.toLowerCase().replace(/[-_]+/g, " ").trim();
}

export function searchMenu(
  query: string,
  destinations: SearchResult[],
  cards: SearchResult[],
): SearchResult[] {
  const term = normalise(query.replace(/^[#~\/ ]+/, ""));
  if (!term) return destinations;

  // Visitors often type the company first even when the role is listed first.
  const words = term.split(/\s+/);
  const matches = (text: string) => {
    const label = normalise(text);
    return words.every((word) => label.includes(word));
  };
  return [
    ...destinations.filter(({ id, title }) => matches(id + " " + title)),
    ...cards.filter(({ title }) => matches(title)),
  ];
}

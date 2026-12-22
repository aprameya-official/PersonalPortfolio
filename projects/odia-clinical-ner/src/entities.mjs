export const kinds = [
  [
    "PER",
    "Person",
    "#6345ad",
    "#eee7ff",
    [
      "ସୁନୀତା ଦାସ",
      "ରମେଶ ନାୟକ",
      "ମୀରା",
      "ଅମିତ",
      "ଅନିତା",
      "ସୁରେଶ",
      "ରାଜେଶ",
      "ସୀତା",
      "ରାମ",
    ],
  ],
  [
    "DIS",
    "Disease",
    "#b33961",
    "#ffe3ed",
    [
      "ମଧୁମେହ",
      "ମ୍ୟାଲେରିଆ",
      "ଉଚ୍ଚ ରକ୍ତଚାପ",
      "ଡେଙ୍ଗୁ",
      "ଯକ୍ଷ୍ମା",
      "ଆଜମା",
      "କର୍କଟ ରୋଗ",
      "ନିମୋନିଆ",
    ],
  ],
  [
    "SYM",
    "Symptom",
    "#a54d12",
    "#ffe9d3",
    [
      "ଜ୍ୱର",
      "କାଶ",
      "ଥଣ୍ଡା",
      "ମୁଣ୍ଡବିନ୍ଧା",
      "ମୁଣ୍ଡ ବିନ୍ଧା",
      "ଯନ୍ତ୍ରଣା",
      "ବାନ୍ତି",
      "ଦୁର୍ବଳତା",
      "ଫୁଲା",
      "ନିଶ୍ୱାସ କଷ୍ଟ",
      "ବ୍ୟଥା",
      "ଛାତି ବ୍ୟଥା",
      "ବେଦନା",
    ],
  ],
  [
    "MED",
    "Medication",
    "#007665",
    "#d5f3e9",
    [
      "ପାରାସିଟାମଲ",
      "ମେଟଫର୍ମିନ",
      "ଇନସୁଲିନ",
      "ଆସ୍ପିରିନ",
      "ଆଇବୁପ୍ରୋଫେନ",
      "ପାରାସିଟାମୋଲ",
      "ଆମୋକ୍ସିସିଲିନ",
    ],
  ],
  [
    "TRE",
    "Treatment",
    "#295d9c",
    "#dfedff",
    ["ଫିଜିଓଥେରାପି", "ଅସ୍ତ୍ରୋପଚାର", "ଡାୟାଲିସିସ", "କେମୋଥେରାପି", "ଅପରେସନ", "କିମୋଥେରାପି"],
  ],
  [
    "LOC",
    "Anatomical location",
    "#96601a",
    "#faefb8",
    ["ବାମ ପାର୍ଶ୍ୱରେ", "ଡାହାଣ ପାର୍ଶ୍ୱରେ", "ବାମ", "ଡାହାଣ", "ତଳ ଭାଗରେ", "ଉପର ଭାଗରେ"],
  ],
  [
    "BOD",
    "Body part",
    "#425682",
    "#e2e6f8",
    [
      "ହାତ",
      "ହାତରେ",
      "ମୁଣ୍ଡ",
      "ପେଟ",
      "ଆଖି",
      "ଗୋଡ଼",
      "ଆଣ୍ଠୁ",
      "ଆଣ୍ଠୁରେ",
      "ପାଦ",
      "ଛାତି",
      "ହୃଦୟ",
      "ଚର୍ମ",
      "ଫୁସଫୁସ",
      "ପିଠିରେ",
      "ପେଟରେ",
      "କାନ୍ଧରେ",
      "ଗୋଡ଼ରେ",
    ],
  ],
];
export const samples = [
  [
    "Outpatient visit",
    "ସୁନୀତା ଦାସ ଗତ ତିନି ଦିନ ଧରି ଜ୍ୱର ଓ କାଶ ଅନୁଭବ କରୁଛନ୍ତି। ତାଙ୍କୁ ପୂର୍ବରୁ ମଧୁମେହ ଥିଲା। ସେ ଗତକାଲି ପାରାସିଟାମଲ ନେଇଥିଲେ। ଆଜି ସେ ବାମ କାନ୍ଧରେ ଯନ୍ତ୍ରଣା ବିଷୟରେ କହିଲେ।",
  ],
  [
    "Joint pain",
    "ରମେଶ ନାୟକ ଡାହାଣ ଆଣ୍ଠୁରେ ଯନ୍ତ୍ରଣା ଓ ଫୁଲା ଅନୁଭବ କରୁଛନ୍ତି। ସେ ଦୁଇ ସପ୍ତାହ ଧରି ଫିଜିଓଥେରାପି ନେଉଛନ୍ତି।",
  ],
  [
    "Follow-up",
    "ମୀରା ଆଜି ପୁଣି ଡାକ୍ତରଙ୍କୁ ଦେଖା କଲେ। ତାଙ୍କର ମଧୁମେହ ଓ ଉଚ୍ଚ ରକ୍ତଚାପ ଅଛି। ସେ ଇନସୁଲିନ ନେଉଛନ୍ତି। ଆଜି ସେ ଦୁର୍ବଳତା ଅନୁଭବ କରୁଛନ୍ତି।",
  ],
];
const dictionary = kinds
  .flatMap(([type, , , , words]) =>
    words.map((s) => [type, s.normalize().split(" ")]),
  )
  .sort((a, b) => b[1].length - a[1].length);
export function tokenize(text) {
  return Array.from(
    text.matchAll(/[\p{L}\p{M}\p{N}\u200c\u200d]+|[^\s]/gu),
    (m) => ({ word: m[0], start: m.index, end: m.index + m[0].length }),
  );
}
export function suggest(tokens) {
  const spans = [];
  for (let i = 0; i < tokens.length; i++) {
    const match = dictionary.find(([, parts]) =>
      parts.every((s, j) => tokens[i + j]?.word.normalize() === s),
    );
    if (match) {
      const end = i + match[1].length - 1;
      spans.push({ from: i, to: end, type: match[0] });
      i = end;
    }
  }
  return spans;
}
export function change(spans, from, to, type) {
  const keep = spans.filter((x) => x.from > to || x.to < from);
  if (type) keep.push({ from, to, type });
  return keep.sort((a, b) => a.from - b.from);
}
export function bio(tokens, spans) {
  const tags = tokens.map((t) => ({ ...t, tag: "O" }));
  for (const s of spans)
    for (let i = s.from; i <= s.to; i++)
      tags[i].tag = (i === s.from ? "B-" : "I-") + s.type;
  return tags;
}
export function readBio(input) {
  let text = "",
    type = "",
    spans = [],
    i = 0;
  for (const line of input.trim().split(/\r?\n/)) {
    if (!line.trim()) {
      type = "";
      text += "\n";
      continue;
    }
    const parts = line.trim().split(/\s+/);
    const [word, tag] = parts;
    if (
      parts.length !== 2 ||
      !word ||
      tokenize(word).length !== 1 ||
      !(
        tag === "O" ||
        (/^[BI]-/.test(tag) && kinds.some((k) => k[0] === tag.slice(2)))
      )
    )
      throw Error(
        "Expected one token and one BIO label per line. Separate punctuation from words.",
      );
    if (text && !text.endsWith("\n")) text += " ";
    text += word;
    if (tag.startsWith("I-")) {
      if (!type || type !== tag.slice(2))
        throw Error("An I- label must follow the same entity type.");
      spans.at(-1).to = i;
    } else if (tag !== "O") spans.push({ from: i, to: i, type: tag.slice(2) });
    type = tag.slice(2);
    i++;
  }
  if (!i || text.length > 5000) throw Error("Use 1–5,000 characters of text.");
  return { text, spans };
}

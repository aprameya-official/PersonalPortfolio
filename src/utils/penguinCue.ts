// Components announce completed actions. The guide owns timing and presentation.
export const cueLines = {
  night: [
    "One tug and we’ve got moonlight.",
    "My favourite light for late-night coding.",
    "Now the stars are out.",
  ],
  day: [
    "Who ordered the sunshine?",
    "Give me a second to blink… there.",
    "Time for a good stretch.",
  ],
  photo: ["Now we’ve met in person. Almost."],
  music: ["One more song before I call it a night."],
  coffee: ["I’ll take mine iced, please."],
  design: ["My favourite colour scheme? Black and white."],
  mountains: ["I’ll take the window seat, please."],
  cricket: ["I’ll field. Catching with flippers takes practice."],
  shortcut: ["We can pick up where we left off."],
  project: ["What did you think? I’d love your feedback."],
  credential: ["Happy to tell you more about the course."],
  source: ["Want to explore another example?"],
  home: ["Back at the top. Still got both flippers!"],
};
export type PenguinCue = keyof typeof cueLines;
export function penguinCue(cue: PenguinCue) {
  window.dispatchEvent(new CustomEvent("penguin-cue", { detail: cue }));
}

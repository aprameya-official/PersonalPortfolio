// Components announce completed actions. The guide owns timing and presentation.
export const cueLines = {
  night: [
    "There’s the moon. Mind if I stay up a little longer?",
    "My favourite light for late-night coding.",
    "Now the stars are out.",
  ],
  day: [
    "Hello, sunshine!",
    "Give me a second to blink… there.",
    "Time for a good stretch.",
  ],
  photo: ["Now we’ve met in person. Almost."],
  coffee: ["One more song before I call it a night."],
  mountains: ["I’ll take the window seat, please."],
  cricket: ["I’ll field. Catching with flippers takes practice."],
  shortcut: ["We can pick up where we left off."],
  project: ["What did you think? I’d love your feedback."],
  credential: ["Happy to tell you more about the course."],
  source: ["Want to explore another example?"],
  home: ["Home sweet localhost."],
};
export type PenguinCue = keyof typeof cueLines;
export function penguinCue(cue: PenguinCue) {
  window.dispatchEvent(new CustomEvent("penguin-cue", { detail: cue }));
}

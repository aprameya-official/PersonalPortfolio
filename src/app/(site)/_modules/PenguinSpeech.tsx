import { useEffect, useRef } from "react";
import styles from "./Guide.module.css";

// The renderer advances the letters and samples the jaw on the very same
// frame. No independent timeouts to cancel when a card loses focus.
export type SpeechClock = { current: null | ((now: number) => number) };

export function PenguinSpeech({
  text,
  clock,
  history,
  animate,
  delay = 0,
}: {
  text: string;
  clock: SpeechClock;
  history?: { current: Set<string> };
  animate: boolean;
  delay?: number;
}) {
  const shown = useRef<HTMLSpanElement>(null);
  const remaining = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const ink = shown.current,
      rest = remaining.current;
    if (!ink || !rest) return;
    if (!animate || history?.current.has(text)) {
      ink.textContent = text;
      rest.textContent = "";
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let cursor = 0;
    let start: number | undefined;
    // Group a few letters into a speaking beat, closing on punctuation.
    const timing: number[] = [];
    let duration = 0;
    for (const letter of text) {
      timing.push(duration);
      const decimal = letter === "." && /\d/.test(text[timing.length] ?? "");
      duration +=
        !decimal && /[.!?…]/.test(letter)
          ? 216
          : /[,;:]/.test(letter)
            ? 136
            : letter === " "
              ? 53
              : text.length <= 10
                ? 77
                : 32;
    }
    const beats = Array.from(text.matchAll(/[\p{L}\p{N}’]+/gu), (word) => {
      const first = word.index!;
      const last = first + word[0].length - 1;
      const length = timing[last] - timing[first] + 85;
      return {
        at: timing[first],
        length,
        count: Math.max(1, Math.round(length / 165)),
      };
    });
    const finish = () => {
      ink.textContent = text;
      rest.textContent = "";
      clock.current = null;
    };
    if (reduced.matches) {
      finish();
      return;
    }
    ink.textContent = "";
    rest.textContent = text;
    clock.current = (now) => {
      start ??= now + delay;
      const elapsed = now - start;
      if (elapsed < 0) return 0;
      if (elapsed >= duration + 85) {
        finish();
        return 0;
      }
      // Remember the first audible beat, even if a hover interrupts it.
      // A later visit shows the full line without starting the jaw again.
      if (!cursor) history?.current.add(text);
      const before = cursor;
      while (cursor < text.length && timing[cursor] <= elapsed) cursor++;
      if (before !== cursor) {
        ink.textContent = text.slice(0, cursor);
        rest.textContent = text.slice(cursor);
      }
      const beat = beats.findLast((b) => b.at <= elapsed);
      if (!beat || elapsed >= beat.at + beat.length) return 0;
      const phase = (elapsed - beat.at) / beat.length;
      return Math.pow(Math.abs(Math.sin(Math.PI * phase * beat.count)), 0.8);
    };
    reduced.addEventListener("change", finish);
    return () => {
      reduced.removeEventListener("change", finish);
      clock.current = null;
    };
  }, [text, clock, animate, delay, history]);
  return (
    <>
      <span className="sr-only" role="status" aria-atomic="true">
        {text}
      </span>
      <span aria-hidden="true">
        <span ref={shown}>{animate ? "" : text}</span>
        <span ref={remaining} className={styles.unspoken}>
          {animate ? text : ""}
        </span>
      </span>
    </>
  );
}

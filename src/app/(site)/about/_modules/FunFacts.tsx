import { penguinCue } from "@/utils/penguinCue";
import { useState, useRef } from "react";

const entries = [
  {
    label: "Music",
    title: "Late-night playlists",
    description:
      "I do some of my best thinking late in the evening, when the world is quiet and I’ve got a playlist on.",
    symbol: "♫",
    cue: "music",
  },
  {
    label: "Travel",
    title: "Mountain roads",
    description:
      "Give me a winding mountain road and time to take the long way. The drive is often my favourite part of the trip.",
    symbol: "△",
    cue: "mountains",
  },
  {
    label: "Cricket",
    title: "Time on the pitch",
    description:
      "I’m usually quiet when I meet new people. A game of cricket changes that pretty quickly.",
    symbol: "◉",
    cue: "cricket",
  },
  {
    label: "Coffee",
    title: "A fresh pair of eyes",
    description:
      "When I’ve read the same few lines of code ten times, it’s time for coffee. The bug is usually easier to spot when I get back.",
    symbol: "☕︎",
    cue: "coffee",
  },
  {
    label: "Design",
    title: "Straight to dark mode",
    description:
      "One of the first things I look for in a new app is the dark mode switch. I love a quiet interface that makes it easy to find what I need.",
    symbol: "☾",
    cue: "design",
  },
] as const;

const formatNumber = (value: number) => String(value).padStart(2, "0");

export default function FunFacts() {
  const [index, setIndex] = useState(0);
  const start = useRef<React.Touch | null>(null);
  function choose(next: number) {
    if (next === index) return;
    setIndex(next);
    penguinCue(entries[next].cue);
  }
  const move = (step: number) =>
    choose((index + step + entries.length) % entries.length);
  const { label, title, description, symbol } = entries[index];
  return (
    <section
      id="my-fun-facts"
      className="scroll-mt-[6rem]"
      aria-label="After hours"
      aria-roledescription="carousel"
    >
      <h2 className="code-label text-32 font-medium">
        <span className="text-accent">#</span>after-hours
      </h2>
      <div
        className="life-slider"
        onTouchStart={(e) => {
          start.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onTouchEnd={(e) => {
          if (start.current === null) return;
          const dx = e.changedTouches[0].clientX - start.current.clientX;
          const dy = e.changedTouches[0].clientY - start.current.clientY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
            move(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <div aria-live="polite" aria-atomic="true">
          <div key={index} className="life-entry">
            <span aria-hidden>{symbol}</span>
            <small className="code-label">
              {formatNumber(index + 1)} / {formatNumber(entries.length)} · {label}
            </small>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
        <div className="life-controls">
          {entries.map(({ label }, i) => (
            <button
              type="button"
              key={label}
              aria-label={label}
              aria-current={i === index}
              onClick={() => choose(i)}
            />
          ))}
          <button
            type="button"
            aria-label="Previous story"
            onClick={() => move(-1)}
          >
            ←
          </button>
          <button type="button" aria-label="Next story" onClick={() => move(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}

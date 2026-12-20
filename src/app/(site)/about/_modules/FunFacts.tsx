"use client";
import { penguinCue } from "@/utils/penguinCue";
import { useState, useRef } from "react";

const entries = [
  [
    "Music",
    "Late-night playlists",
    "I do some of my best thinking late in the evening, with a playlist on and my editor in dark mode.",
    "☾",
  ],
  [
    "Travel",
    "Mountain roads",
    "Give me a winding mountain road and time to take the long way. The drive is often my favourite part of the trip.",
    "△",
  ],
  [
    "Cricket",
    "Time on the pitch",
    "I’m usually quiet when I meet new people. A game of cricket changes that pretty quickly.",
    "◉",
  ],
];

export default function FunFacts() {
  const [index, setIndex] = useState(0);
  const start = useRef<React.Touch | null>(null);
  function choose(next: number) {
    if (next === index) return;
    setIndex(next);
    penguinCue((["coffee", "mountains", "cricket"] as const)[next]);
  }
  const move = (step: number) =>
    choose((index + step + entries.length) % entries.length);
  const [label, title, description, symbol] = entries[index];
  return (
    <section
      id="my-fun-facts"
      className="scroll-mt-[6rem]"
      aria-label="Off the clock"
      aria-roledescription="carousel"
    >
      <h2 className="code-label text-32 font-medium">
        <span className="text-accent">#</span>outside-work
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
              0{index + 1} / 03 · {label}
            </small>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
        <div className="life-controls">
          {entries.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-label={name}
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

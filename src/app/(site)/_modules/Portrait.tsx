"use client";
import { penguinCue } from "@/utils/penguinCue";
import { useRef, useState } from "react";
import Img from "@/components/elements/Img";

export default function Portrait() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  return (
    <figure className="portrait">
      <button
        type="button"
        className="portrait-frame portrait-scene"
        aria-label="Enlarge portrait of Aprameya"
        onClick={() => {
          setExpanded(true);
          viewer.current?.showModal();
        }}
      >
        <Img
          src="/images/portrait-window-750.webp"
          alt="Aprameya Pattnaik"
          width="750"
          height="873"
        />
        <span aria-hidden>⤢</span>
      </button>
      <figcaption>
        <span>~/</span>aprameya<span>.webp</span>
      </figcaption>
      <dialog
        ref={viewer}
        onClose={() => penguinCue("photo")}
        className="shell-dialog photo-view"
        aria-label="Aprameya Pattnaik"
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current?.close();
        }}
      >
        <form method="dialog">
          <span>~/aprameya.webp</span>
          <button aria-label="Close portrait">×</button>
        </form>
        {expanded && (
          <div className="portrait-scene">
            <Img
              src="/images/portrait-window.webp"
              width="1162"
              height="1353"
              alt="Black-and-white portrait of Aprameya Pattnaik"
            />
          </div>
        )}
      </dialog>
    </figure>
  );
}

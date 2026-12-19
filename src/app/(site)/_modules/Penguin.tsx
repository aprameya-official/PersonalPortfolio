import { useEffect, useRef, useState } from "react";

import type { ContactCue } from "./Contacts";
import { usePortfolioGuide } from "./usePortfolioGuide";
import { PenguinSpeech } from "./PenguinSpeech";
import styles from "./Guide.module.css";

export default function Penguin({ contact }: { contact: ContactCue }) {
  const { slot, dock, open, setOpen, stop, next, topic, crossing } =
    usePortfolioGuide(
      contact.phase === "invalid"
        ? contact.field
        : contact.phase === "ready"
          ? "contact-send"
          : undefined,
    );
  const speech = useRef<null | ((now: number) => number)>(null);
  const button = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hello, setHello] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    const controller = new AbortController();
    import("./penguinScene")
      .then(async ({ mountPenguin }) => {
        // Separate module evaluation from WebGL context creation.
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        if (
          !controller.signal.aborted &&
          canvas.current &&
          button.current &&
          canvas.current.getContext("webgl2", { alpha: true, antialias: true })
        ) {
          dispose = await mountPenguin(
            canvas.current,
            button.current,
            speech,
            controller.signal,
            () => {
              if (!controller.signal.aborted) setReady(true);
            },
          );
          if (controller.signal.aborted) return dispose();
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setReady(false);
      });
    return () => {
      controller.abort();
      dispose?.();
    };
  }, []);
  useEffect(() => {
    if (!hello) return;
    const timer = setTimeout(() => setHello(0), 2450);
    return () => clearTimeout(timer);
  }, [hello]);
  useEffect(() => {
    setHello(0);
  }, [stop, topic]);
  const mail = stop?.id === "contacts" ? contact : null;
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => {
    if (contact.phase !== "sent") return;
    setOpen(true);
    setHello(0);
    setCelebrating(true);
    button.current?.dispatchEvent(new Event("mail-sent"));
    const timer = window.setTimeout(() => setCelebrating(false), 3200);
    return () => {
      window.clearTimeout(timer);
      setCelebrating(false);
    };
  }, [contact, setOpen]);
  useEffect(() => {
    if (
      mail?.phase === "greeting" ||
      mail?.phase === "invalid" ||
      mail?.phase === "ready"
    ) {
      setHello(0);
      setOpen(true);
    }
  }, [mail, setOpen]);
  const mailLine =
    mail?.phase === "ready"
      ? "Ready to send?"
      : mail?.phase === "invalid"
        ? mail.hint
        : mail?.phase === "greeting"
          ? `¡Hola, ${mail.name}!`
          : mail?.phase === "sending"
            ? "Sealing the envelope…"
            : mail?.phase === "sent"
              ? celebrating
                ? `Sent! Thanks${mail.name ? ", " + mail.name : ""}!`
                : "Your note is on its way!"
              : null;
  const line =
    topic?.line ??
    (!hello ? mailLine : null) ??
    (stop ? (hello ? stop.reply : stop.note) : hello ? "Hi again!" : "¡Hola!");
  const dialogue = (
    <PenguinSpeech
      key={line + hello}
      text={line}
      clock={speech}
      animate={ready && !crossing && (!stop || open)}
      delay={!stop && !hello ? 750 : 85}
    />
  );
  return (
    <div ref={slot} className={styles.slot}>
      <div
        ref={dock}
        className={styles.guide}
        onKeyDown={(event) => {
          if (event.key === "Escape" && stop) {
            setOpen(false);
            button.current?.focus();
          }
        }}
      >
        <button
          type="button"
          ref={button}
          data-rendered={ready || undefined}
          className="penguin"
          aria-label={
            stop
              ? open
                ? stop.action
                : "Show penguin guide"
              : "Say hola to the penguin"
          }
          onClick={(event) => {
            if (stop && !open) setOpen(true);
            setHello((value) => (event.defaultPrevented ? 0 : value + 1));
          }}
        >
          <span className="ice-shadow" />
          {mail && celebrating && (
            <span className={styles.burst} aria-hidden>
              <i>✦</i>
              <i>♥</i>
              <i>✧</i>
              <i>✦</i>
              <i>♥</i>
              <i>✧</i>
            </span>
          )}
          <img
            sizes="(max-width: 450px) calc(95vw - 28px), (max-width: 1023px) 400px, 528px"
            srcSet="/images/penguin-400.webp 400w, /images/penguin-640.webp 640w, /images/penguin-800.webp 800w, /images/penguin.webp 1054w"
            width={1054}
            height={844}
            className="penguin-fallback"
            fetchPriority="high"
            src="/images/penguin.webp"
            alt=""
          />
          <canvas ref={canvas} className="relative w-full h-full" aria-hidden />
          {!stop && (
            <>
              {" "}
              <span className="greeting" key={hello}>
                {dialogue}
              </span>
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 480 384"
                aria-hidden
              >
                <path
                  fill="currentColor"
                  d="M57 159q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12M430 253q1 14 13 15-12 1-13 15-1-14-13-15 12-1 13-15"
                />
                <path
                  fill="#ffb74d"
                  d="M92 44q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11"
                />
                <g className="notes" fill="currentColor">
                  <path
                    transform="translate(-28 -15) rotate(-13 94 100)"
                    d="M83 87l26-5v26a7 5.5 0 1 1-4-5V90l-18 4v19a7 5.5 0 1 1-4-5Z"
                  />
                </g>
                {hello > 0 && (
                  <path
                    key={hello}
                    className="cheer"
                    fill="#fc7799"
                    d="M407 125c-32-20-9-35 0-22 10-13 32 2 0 22"
                  />
                )}
              </svg>
            </>
          )}
          {stop && stop.id !== "hacktoberfest" && hello > 0 && (
            <span
              key={hello}
              className={styles.charm}
              data-stop={stop.id}
              aria-hidden
            >
              {
                (
                  {
                    projects: "✦",
                    skills: "</>",
                    about: "♥",
                    "my-fun-facts": "♫",
                    education: "✧",
                    contacts: "✉",
                  } as Record<string, string>
                )[stop.id]
              }
            </span>
          )}
        </button>
        {stop && (
          <aside className={styles.caption} aria-label="Portfolio guide">
            <div key={stop.id} className={styles.words} hidden={!open}>
              {topic ? (
                <div className={styles.explanation} key={topic.title}>
                  <strong>{topic.title}</strong>
                  <p>{dialogue}</p>
                </div>
              ) : (
                <button
                  className={styles.prompt}
                  type="button"
                  aria-label={stop.action}
                  onClick={() => button.current?.click()}
                >
                  {dialogue}
                </button>
              )}
              {topic?.source ? (
                <a
                  data-skill-source
                  href={topic.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    topic.title +
                    " on GitHub — " +
                    topic.sourceLabel +
                    " (opens in a new tab)"
                  }
                >
                  <span className={styles.github} aria-hidden />
                  {topic.sourceLabel} ↗
                </a>
              ) : (
                <a href={"#" + (next?.id ?? "home")}>
                  {next ? next.title : "Back to top"}{" "}
                  <span aria-hidden>{next ? "↓" : "↑"}</span>
                </a>
              )}
            </div>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-label={open ? "Hide guide text" : "Show guide text"}
              onClick={() => setOpen(!open)}
            >
              {open ? "×" : "Show guide"}
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}

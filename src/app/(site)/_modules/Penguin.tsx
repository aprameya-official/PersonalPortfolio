import { cueLines, penguinCue, type PenguinCue } from "@/utils/penguinCue";
import { useEffect, useRef, useState } from "react";

import type { ContactCue } from "./Contacts";
import { usePortfolioGuide } from "./usePortfolioGuide";
import { prepareFur } from "./prepareFur";
import { PenguinSpeech } from "./PenguinSpeech";
import styles from "./Guide.module.css";

import { napFormats, posterSizes } from "./posters";

const wakeLines = [
  "¡Hola! I was just resting my pixels.",
  "¡Hola! Did I sleep through stand-up?",
  "¡Hola! I’m awake. Mostly.",
  "¡Hola! You caught me mid-nap.",
];
const idleLines = [
  "I write code. I also do backflips.",
  "Tiny me handles the lights up there.",
  "I’ll race you to the projects.",
  "Hold my flipper for a handshake.",
  "Tap my headphones. I’ve been practising.",
  "My first language? Mostly squeaks.",
  "I can type with two flippers. Slowly.",
  "I call this look business penguin.",
];
const greetings = [
  "¡Hola! Come a little closer.",
  "Tap my headphones for a flip.",
  "¡Hola! I saved you a front-row seat.",
  "You can hold my flipper, too.",
];
const touches = {
  headphones: [
    "I know this bit by heart.",
    "Wait for the beat… there!",
    "My feet always join in.",
  ],
  feet: [
    "Those are my dancing paws!",
    "Careful, my toes are ticklish.",
    "Left, right… did you catch that?",
  ],
  beak: ["Boop! You got me.", "Was that a penguin kiss?", "Ooh, cold fingers!"],
  both: [
    "Both flippers up!",
    "One, two… double high five!",
    "Look, no flippers left!",
  ],
  shake: [
    "Let’s shake on it.",
    "A proper handshake. Nice to meet you.",
    "Warm hands! Mine are always cold.",
  ],
  cuddle: [
    "Five more seconds like this?",
    "I’m quite cosy here.",
    "That’s the spot. Don’t move.",
  ],
  head: [
    "Right between the headphones. Perfect.",
    "A little to the left… there.",
    "You’ve found my favourite spot.",
    "One more pat?",
  ],
  belly: [
    "Hey! That tickles.",
    "I was trying so hard to keep a straight face.",
    "Careful, I’m ticklish there!",
    "Hang on, let me catch my breath.",
  ],
  left: [
    "High five!",
    "Right on the flipper. Nice!",
    "Now try the other flipper.",
  ],
  right: [
    "I’m waving back!",
    "Hold on a moment and I’ll shake your hand.",
    "Over here! Can you see me?",
  ],
};

// Draw without replacement and keep the last line out of the next draw.
function pickReply(
  history: Map<string, string[]>,
  key: string,
  lines: string[],
) {
  const recent = history.get(key) ?? [];
  const unseen = lines.filter((line) => !recent.includes(line));
  const pool = unseen.length
    ? unseen
    : lines.filter((line) => line !== recent.at(-1));
  const line = pool[Math.floor(Math.random() * pool.length)] ?? lines[0];
  history.set(key, unseen.length ? [...recent, line] : [line]);
  return line;
}

// A frame callback can run while the compositor is still painting the hero.
// Starting WebGL then makes the main thread wait for that same GPU queue.
function afterFirstPaint() {
  return new Promise<void>((resolve) => {
    if (performance.getEntriesByName("first-contentful-paint").length) {
      resolve();
      return;
    }
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
      requestAnimationFrame(() => setTimeout(resolve, 0));
      return;
    }
    const finish = () => {
      clearTimeout(timer);
      observer.disconnect();
      resolve();
    };
    const observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length) finish();
    });
    // Background tabs and embedded browsers may not report paint timing.
    const timer = window.setTimeout(finish, 500);
    observer.observe({ type: "paint", buffered: true });
  });
}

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
  const [feeling, setFeeling] = useState("");
  const [cue, setCue] = useState<{ name: PenguinCue; line: string } | null>(
    null,
  );
  const spoken = useRef(new Set<string>());
  const replies = useRef(new Map<string, string[]>());
  const lastTap = useRef({ at: -Infinity, key: "", run: 0 });
  const [gestureLine, setGestureLine] = useState("");
  const [asleep, setAsleep] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [danceLine, setDanceLine] = useState("");
  const [replay, setReplay] = useState("");
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const lastDanceFrame = useRef(0);
  function finishDance() {
    setPlaying(false);
    setReplay("");
    setDanceLine("");
  }
  function dance() {
    if (danceLine || stop) return;
    setAsleep(false);
    setCue(null);
    setHello(0);
    setFeeling("");
    setDanceLine(
      pickReply(replies.current, "dance", [
        "Watch my feet!",
        "One, two… watch the flip!",
        "Save me a spot on the dance floor.",
      ]),
    );
  }
  // Only show "Dancing" after a frame has been rendered. If the canvas
  // stalls, load the same choreography captured from the 3D model.
  useEffect(() => {
    const pet = button.current;
    if (!danceLine || !pet) return;
    if (stop) return finishDance();
    if (replay) return;
    function playBackup() {
      const dark = document.documentElement.classList.contains("dark");
      setPlaying(false);
      setReplay(dark ? "/images/dance-dark.webp" : "/images/dance-light.webp");
    }
    if (!ready) {
      if (fallback) return playBackup();
      const timer = window.setTimeout(playBackup, 2000);
      return () => window.clearTimeout(timer);
    }
    lastDanceFrame.current = 0;
    const started = performance.now();
    pet.dispatchEvent(new Event("dance"));
    const timer = window.setInterval(() => {
      if (performance.now() - (lastDanceFrame.current || started) > 850)
        playBackup();
    }, 300);
    // Native animation frames can stop advancing in a backgrounded tab.
    // Never leave the action locked if the scene misses its last frame.
    const deadline = window.setTimeout(finishDance, 6800);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(deadline);
      pet.dispatchEvent(new Event("cancel-dance"));
    };
  }, [danceLine, ready, stop, fallback, replay]);
  useEffect(() => {
    if (!replay) return;
    const timer = window.setTimeout(finishDance, playing ? 6000 : 15000);
    return () => window.clearTimeout(timer);
  }, [replay, playing]);
  // Start with the system preference, then honor a saved override while
  // the poster is visible. The live scene manages its own palette.
  const [posterTheme, setPosterTheme] = useState(
    "(prefers-color-scheme: dark)",
  );
  useEffect(() => {
    if (ready) return;
    const system = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const dark = document.documentElement.classList.contains("dark");
      // Keep the server's source untouched when the palettes already match.
      // Rewriting its media attribute can restart a responsive image request.
      setPosterTheme(
        dark === system.matches ? system.media : dark ? "all" : "print",
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    system.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      system.removeEventListener("change", sync);
    };
  }, [ready]);
  useEffect(() => {
    // The sleeping poster can be visible long before hydration on a cold load.
    // Count that time once and start its sleep effects while WebGL prepares.
    const pet = button.current;
    const image = pet?.querySelector("picture img");
    const paint = performance.getEntriesByName("first-contentful-paint")[0];
    const preview =
      document.documentElement.classList.contains("has-first-frame");
    let started = preview ? paint?.startTime : undefined;
    function startNap() {
      if (!pet || !(image instanceof HTMLImageElement) || !image.naturalWidth)
        return;
      const load = performance.getEntriesByName(
        image.currentSrc,
        "resource",
      )[0];
      started ??= load
        ? Math.max(load.startTime + load.duration, paint?.startTime ?? 0)
        : performance.now();
      pet.dataset.napping = "";
    }
    if (image instanceof HTMLImageElement && image.complete) startNap();
    else image?.addEventListener("load", startNap, { once: true });
    // A failed or stalled GPU should never leave the sleeping poster up forever.
    const timeout = window.setTimeout(noGraphics, 10000);
    const skip = () => setAsleep(false);
    function noGraphics() {
      if (controller.signal.aborted) return;
      window.clearTimeout(timeout);
      setFallback(true);
      skip();
    }
    let dispose: (() => void) | undefined;
    const controller = new AbortController();
    if (
      scrollY > 8 ||
      (location.hash && location.hash !== "#home") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      skip();
    // A restored top position or a #home jump can fire a zero-distance scroll.
    const onScroll = () => {
      if (scrollY <= 8) return;
      skip();
      window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Respect the browser's data-saving preference and use the existing static fallback.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    // Check the actual canvas before downloading Three.js or generating fur.
    afterFirstPaint()
      .then(async () => {
        if (
          !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !connection?.saveData &&
          !['slow-2g', '2g'].includes(connection?.effectiveType ?? '') &&
          !controller.signal.aborted &&
          canvas.current &&
          button.current &&
          canvas.current.getContext("webgl2", { alpha: true, antialias: true })
        ) {
          const scene = import("./penguinScene");
          const fur = prepareFur(controller.signal, scene);
          const { mountPenguin } = await scene;
          if (controller.signal.aborted) return;
          dispose = await mountPenguin(
            canvas.current,
            button.current,
            speech,
            controller.signal,
            fur,
            started ?? performance.now(),
            () => {
              window.clearTimeout(timeout);
              if (!controller.signal.aborted) setReady(true);
            },
            skip,
            finishDance,
            () => {
              if (!lastDanceFrame.current) setPlaying(true);
              lastDanceFrame.current = performance.now();
            },
          );
          if (controller.signal.aborted) return dispose();
        } else noGraphics();
      })
      .catch(noGraphics);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timeout);
      image?.removeEventListener("load", startNap);
      controller.abort();
      dispose?.();
    };
  }, []);
  useEffect(() => {
    if (!hello) return;
    const timer = setTimeout(() => setHello(0), 3300);
    return () => clearTimeout(timer);
  }, [hello]);
  useEffect(() => {
    setHello(0);
  }, [stop, topic, contact]);
  useEffect(() => {
    if (!feeling) return;
    const timer = window.setTimeout(() => setFeeling(""), 3900);
    return () => clearTimeout(timer);
  }, [feeling]);
  useEffect(() => setFeeling(""), [stop, topic, contact]);
  useEffect(() => {
    function respond(event: Event) {
      const name = (event as CustomEvent<PenguinCue>).detail;
      const lines = cueLines[name];
      if (!lines || !button.current) return;
      setAsleep(false);

      setHello(0);
      setFeeling("");
      setCue({ name, line: pickReply(replies.current, "cue:" + name, lines) });
    }
    window.addEventListener("penguin-cue", respond);
    return () => window.removeEventListener("penguin-cue", respond);
  }, []);
  useEffect(() => {
    if (!cue) return;
    button.current?.dispatchEvent(new Event("guide-cue"));
    const timer = window.setTimeout(() => setCue(null), 3300);
    return () => window.clearTimeout(timer);
  }, [cue, ready]);
  useEffect(() => setCue(null), [stop, contact]);
  useEffect(() => {
    if (topic) setCue(null);
  }, [topic]);
  useEffect(() => {
    // New tabs can take focus before a line is typed. Wait for a real
    // hide/return cycle and discard clicks that stayed on this page.
    let pending: PenguinCue | undefined;
    let away = false;
    let expiry = 0;
    function remember(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a[target="_blank"]');
      if (!link) return;
      pending =
        link.matches("[data-skill-source]") || link.closest("#hacktoberfest")
          ? "source"
          : link.closest("#projects")
            ? "project"
            : link.closest("#education")
              ? "credential"
              : undefined;
      window.clearTimeout(expiry);
      expiry = window.setTimeout(() => {
        pending = undefined;
      }, 1500);
    }
    function visibility() {
      if (!pending) return;
      if (document.hidden) {
        window.clearTimeout(expiry);
        away = true;
      } else if (away) {
        penguinCue(pending);
        pending = undefined;
        away = false;
      }
    }
    document.addEventListener("click", remember);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.clearTimeout(expiry);
      document.removeEventListener("click", remember);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const previous = useRef(stop);
  useEffect(() => {
    if (previous.current && !stop) penguinCue("home");
    previous.current = stop;
  }, [stop]);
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
    mail?.phase === "failed"
      ? "Your draft is still here. Want to try again?"
      : mail?.phase === "ready"
        ? "Ready to send?"
        : mail?.phase === "invalid"
          ? mail.hint
          : mail?.phase === "greeting"
            ? `Nice to meet you, ${mail.name}.`
            : mail?.phase === "sending"
              ? "Sending your message…"
              : mail?.phase === "sent"
                ? celebrating
                  ? `Thank you${mail.name ? ", " + mail.name : ""}.`
                  : "Thanks for writing to me."
                : null;

  const [idleLine, setIdleLine] = useState(wakeLines[0]);
  const idleAtHome =
    !asleep && !stop && !crossing && !cue && !danceLine && !feeling && !hello;
  useEffect(() => {
    // The initial markup stays deterministic while the penguin sleeps.
    setIdleLine(pickReply(replies.current, "wake", wakeLines));
  }, []);
  useEffect(() => {
    // Queue fresh banter behind an interaction instead of replaying the
    // wake-up greeting every time a visitor returns home.
    if (!idleAtHome) {
      if (!asleep) setIdleLine(pickReply(replies.current, "idle", idleLines));
      return;
    }
    if (reduced) return;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (!document.querySelector("dialog[open]"))
          setIdleLine(pickReply(replies.current, "idle", idleLines));
        schedule();
      }, 8500);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [idleAtHome, asleep, reduced]);
  const line =
    cue?.line ??
    (danceLine || feeling || topic?.line) ??
    (!hello ? mailLine : null) ??
    (hello ? gestureLine : (stop?.note ?? idleLine));
  const dialogue = (
    <PenguinSpeech
      key={line + hello}
      text={line}
      clock={speech}
      history={mailLine || idleAtHome ? undefined : spoken}
      animate={ready && !replay && !crossing && (!stop || open)}
      delay={85}
    />
  );
  const guide = (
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
          data-replay={(replay && playing) || undefined}
          data-cue={cue?.name}
          data-asleep={asleep || undefined}
          className="penguin"
          aria-label={
            stop
              ? open
                ? stop.action
                : "Show my introduction"
              : asleep
                ? "Say hello to me"
                : "Say hello to me — " + line
          }
          onClick={(event) => {
            setAsleep(false);
            setCue(null);
            if (stop && !open) setOpen(true);
            const zone = event.currentTarget.dataset.touch as
              | keyof typeof touches
              | undefined;
            // With reduced motion, only the explicit playback control opts in.
            if (!stop && !reduced && zone === "headphones") {
              dance();
              return;
            }
            if (!stop && !reduced && !ready && event.detail) {
              const rect = event.currentTarget.getBoundingClientRect();
              const x = Math.abs(
                (event.clientX - rect.left) / rect.width - 0.5,
              );
              const y = (event.clientY - rect.top) / rect.height;
              if (x > 0.21 && x < 0.39 && y > 0.21 && y < 0.59) {
                dance();
                return;
              }
            }
            const now = performance.now();
            const key = zone ?? stop?.id ?? "home";
            const last = lastTap.current;
            const gap = now - last.at;
            const run = last.key === key && gap < 2400 ? last.run + 1 : 1;
            lastTap.current = { key, at: now, run };
            // Keep listening while a visitor pets the same spot. The model
            // still responds to every touch, even while a sentence finishes.
            if (run > 1 && gap < 850) return;
            if (zone) {
              if (zone === "belly" && run === 2 && !reduced)
                setFeeling("You tickled me right off my feet!");
              else setFeeling(pickReply(replies.current, key, touches[zone]));
              setHello(0);
            } else {
              setFeeling("");
              setGestureLine(
                pickReply(replies.current, key, stop?.replies ?? greetings),
              );
              setHello((value) => value + 1);
            }
          }}
        >
          {(cue?.name === "night" || cue?.name === "day") && (
            <svg
              key={cue.name}
              className="sky-sign"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
              {cue.name === "night" ? (
                <path
                  fill="currentColor"
                  d="M38 10a22 22 0 1 0 15 33A24 24 0 0 1 38 10Z"
                />
              ) : (
                <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
                  <circle cx="32" cy="32" r="12" fill="currentColor" />
                  <path d="M32 5v6m0 42v6M5 32h6m42 0h6M13 13l4 4m30 30 4 4M13 51l4-4m30-30 4-4" />
                </g>
              )}
            </svg>
          )}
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
          <picture>
            {!fallback &&
              napFormats.flatMap(({ type, dark, light }) => [
                <source
                  key={type + "-dark"}
                  type={type}
                  media={
                    posterTheme + " and (prefers-reduced-motion: no-preference)"
                  }
                  sizes={posterSizes}
                  srcSet={dark}
                />,
                <source
                  key={type}
                  type={type}
                  media="(prefers-reduced-motion: no-preference)"
                  sizes={posterSizes}
                  srcSet={light}
                />,
              ])}
            <source
              media={posterTheme}
              sizes={posterSizes}
              srcSet="/images/dark-penguin-400.webp 400w, /images/dark-penguin-640.webp 640w, /images/dark-penguin-800.webp 800w, /images/dark-penguin.webp 1054w"
            />
            <img
              sizes={posterSizes}
              srcSet="/images/penguin-400.webp 400w, /images/penguin-640.webp 640w, /images/penguin-800.webp 800w, /images/penguin.webp 1054w"
              width={1054}
              height={844}
              className="penguin-fallback"
              fetchPriority="high"
              src="/images/penguin.webp"
              alt=""
            />
          </picture>
          <canvas ref={canvas} className="relative w-full h-full" aria-hidden />
          {replay && !stop && (
            <img
              className="dance-replay"
              src={replay}
              alt=""
              onLoad={() => setPlaying(true)}
              onError={finishDance}
            />
          )}
          {!stop && (
            <>
              {" "}
              {asleep ? (
                <span className="sleep-notes" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span className="breath-puff" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              ) : (
                <span
                  className="greeting"
                  aria-hidden="true"
                  data-dance={!!danceLine || undefined}
                  key={line + hello}
                >
                  <svg
                    aria-hidden="true"
                    className="speech-ink"
                    viewBox="0 0 320 80"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M151 3C262 1 316 10 317 37C319 61 284 73 205 76Q208 87 222 96Q197 91 184 77C44 81 6 66 3 43C-1 16 50 5 151 3Z"
                      fill="#fffefa"
                      stroke="#121621"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <svg
                    aria-hidden="true"
                    className="speech-rays"
                    viewBox="0 0 40 34"
                  >
                    <path
                      fill="currentColor"
                      d="M31 25 9 11 14 6ZM36 21 28 1 35 0ZM26 30 1 26 0 33Z"
                    />
                  </svg>
                  {dialogue}
                </span>
              )}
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
                {(hello > 0 ||
                  (feeling && lastTap.current.key === "cuddle")) && (
                  <path
                    key={hello + feeling}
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
                    experience: "✦",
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
        {!stop && (
          <span
            className="sr-only"
            role="status"
            aria-live={idleAtHome ? "off" : "polite"}
          >
            {asleep ? "Sleeping" : line}
          </span>
        )}
        {stop && (
          <aside className={styles.caption} aria-label="My portfolio notes">
            <span hidden id="portfolio-guide-action">{stop.action}</span>
            <div key={stop.id} className={styles.words} hidden={!open}>
              {topic && !feeling && !cue ? (
                <div className={styles.explanation} key={topic.title}>
                  <strong>{topic.title}</strong>
                  {/* Scroll updates should neither retype nor announce every passing card. */}
                  <p>{topic.automatic ? topic.line : dialogue}</p>
                </div>
              ) : (
                <button
                  className={styles.prompt}
                  type="button"
                  aria-describedby="portfolio-guide-action"
                  onClick={() => button.current?.click()}
                >
                  {dialogue}
                </button>
              )}
              {topic?.source && !feeling && !cue ? (
                <a
                  className="liquid"
                  data-skill-source
                  href={topic.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    topic.title +
                    " — " +
                    topic.sourceLabel +
                    " (opens in a new tab)"
                  }
                >
                  {topic.sourceLabel !== "Live app" && <span className={styles.github} aria-hidden />}
                  {topic.sourceLabel} ↗
                </a>
              ) : (
                <a className="liquid" href={"#" + (next?.id ?? "home")}>
                  {next ? next.title : "Back to top"}{" "}
                  <span aria-hidden>{next ? "↓" : "↑"}</span>
                </a>
              )}
            </div>
            <button
              type="button"
              className={`${styles.toggle} liquid`}
              aria-expanded={open}
              aria-label={open ? "Hide notes" : "Show notes"}
              onClick={() => setOpen(!open)}
            >
              {open ? "×" : "Show notes"}
            </button>
          </aside>
        )}
      </div>
    </div>
  );
  return (
    <>
      {guide}
      <button
        type="button"
        className="music-note action compact"
        onClick={reduced && danceLine ? finishDance : dance}
        aria-disabled={!!danceLine && !reduced}
        data-playing={!!danceLine || undefined}
        style={{
          visibility: stop ? "hidden" : undefined,
        }}
      >
        <span aria-hidden>
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} />
          ))}
        </span>
        {reduced
          ? danceLine
            ? "Stop dance"
            : "Play 6s dance"
          : danceLine
            ? playing
              ? "Dancing…"
              : "Warming up…"
            : "Dance with me"}
      </button>
    </>
  );
}

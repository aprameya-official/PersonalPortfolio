import { useEffect, useRef, useState } from "react";
import { penguinCue } from "@/utils/penguinCue";

const clamp = (n: number) => Math.max(0, Math.min(1, n));

// Each row in the atlas is a separate performance, rendered from the hero
// rig. Reverse the current performance on interruption, even mid-jump.
export default function PolarSwitch() {
  const button = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const control = button.current!;
    const root = document.documentElement;
    const system = matchMedia("(prefers-color-scheme: dark)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = root.classList.contains("dark");
    setDark(active);
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      /* Session only. */
    }

    // Leave the hero's critical path alone. A cold tap can use the still
    // miniature on the same path until the optional frames are decoded.
    const atlas = new Image();
    atlas.fetchPriority = "low";
    const prepare = () => {
      if (reduced.matches || atlas.src) return;
      atlas.src = "/images/polar-pull.avif";
      atlas
        .decode()
        .then(() => {
          control.dataset.poses = "";
        })
        .catch(() => {});
    };
    const warmup = window.setTimeout(() => {
      if (!document.hidden) prepare();
    }, 3200);
    let start = active;
    let progress = 0,
      goal = 0,
      frame = 0,
      previous = 0;
    let drag:
      | { id: number; x: number; from: number; span: number; moved: boolean }
      | undefined;
    let suppressClick = false;
    const rail = control.firstElementChild as HTMLElement;
    function paint() {
      const u = progress;
      // One step, a deliberate pause under the pull cord, then a low hop.
      const step = clamp(u / 0.31);
      const leap = clamp((u - 0.5) / 0.41);
      const x =
        6 * step * step * (3 - 2 * step) + 46 * leap * leap * (3 - 2 * leap);
      const height =
        2 * Math.sin(Math.PI * step) + 6 * Math.sin(Math.PI * leap);
      const tug = Math.max(0, 1 - Math.abs(u - 0.488) / 0.145);
      const recoil = clamp((u - 0.5) / 0.4);
      const sky = clamp((u - 0.34) / 0.31);
      rail.style.setProperty("--above", u < 0.53 ? "3" : "0");
      rail.style.setProperty("--pop", String(1 + height * 0.019));
      rail.style.setProperty("--contact", String(1 - height * 0.109));
      rail.style.setProperty("--walk", (start ? 52 - x : x) + "px");
      rail.style.setProperty("--lift-off", -height + "px");
      rail.style.setProperty(
        "--cord",
        tug * 10 -
          Math.sin(recoil * 2 * Math.PI) * (1 - recoil) ** 2 * 28 +
          "px",
      );
      rail.style.setProperty(
        "--flash",
        String(Math.max(0, 1 - Math.abs(u - 0.57) / 0.15)),
      );
      rail.style.setProperty("--dusk", String(start ? 1 - sky : sky));
      rail.style.setProperty("--pose", Math.round(u * 20) * 5 + "%");
    }
    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      start = active;
      goal = progress = 0;
      rail.removeAttribute("style");
      delete control.dataset.travel;
    }
    function tick(now: number) {
      const stride = (now - previous) / 860;
      previous = now;
      progress = goal
        ? Math.min(1, progress + stride)
        : Math.max(0, progress - stride);
      if (progress === goal) return settle();
      paint();
      frame = requestAnimationFrame(tick);
    }
    function change(next: boolean, manual: boolean) {
      if (next !== active) {
        active = next;
        root.classList.toggle("dark", next);
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute("content", next ? "#10141b" : "#f6f8fc");
        setDark(next);
        if (manual) {
          penguinCue(next ? "night" : "day");
          saved = next ? "dark" : "light";
          try {
            localStorage.setItem("theme", saved);
          } catch {
            /* Session only. */
          }
        }
      }
      goal = Number(next !== start);
      if (!manual || reduced.matches || goal === progress) return settle();
      prepare();
      control.dataset.travel = start ? "left" : "right";
      paint();
      cancelAnimationFrame(frame);
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function click(event: MouseEvent) {
      if (suppressClick && event.detail) {
        suppressClick = false;
        return;
      }
      change(!active, true);
    }
    function key(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        change(event.key === "ArrowRight", true);
      }
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      prepare();
      suppressClick = false;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        from: progress,
        span: control.getBoundingClientRect().width * 0.54,
        moved: false,
      };
      control.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 5) return;
      if (!drag.moved) drag.from = progress;
      drag.moved = true;
      cancelAnimationFrame(frame);
      progress = clamp(drag.from + (start ? -dx : dx) / drag.span);
      if (!reduced.matches) {
        control.dataset.travel = start ? "left" : "right";
        paint();
      }
    }
    function up(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved } = drag;
      drag = undefined;
      if (!moved) return;
      suppressClick = true;
      const destination = progress > 0.5 ? !start : start;
      change(e.type === "pointerup" ? destination : active, true);
    }
    function sync(event: StorageEvent) {
      if (event.key !== null && event.key !== "theme") return;
      saved = event.newValue;
      change(saved ? saved === "dark" : system.matches, false);
    }
    const follow = () => {
      if (!saved) change(system.matches, false);
    };
    const events = new AbortController();
    const opts = { signal: events.signal };
    control.addEventListener("pointerenter", prepare, opts);
    control.addEventListener("focus", prepare, opts);
    control.addEventListener("click", click, opts);
    control.addEventListener("keydown", key, opts);
    control.addEventListener("pointerdown", down, opts);
    control.addEventListener("pointermove", move, opts);
    control.addEventListener("pointerup", up, opts);
    control.addEventListener("pointercancel", up, opts);
    control.addEventListener("lostpointercapture", up, opts);
    system.addEventListener("change", follow, opts);
    reduced.addEventListener("change", settle, opts);
    window.addEventListener("storage", sync, opts);
    return () => {
      events.abort();
      clearTimeout(warmup);
      settle();
    };
  }, []);
  return (
    <button
      ref={button}
      type="button"
      className="day-switch"
      aria-label="Dark mode"
      role="switch"
      aria-checked={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="mode-rail" aria-hidden="true">
        <svg viewBox="0 0 96 42" className="polar-sky">
          <g className="day-sky">
            <circle cx="74" cy="15" r="13" fill="#fff7c5" opacity=".26" />
            <circle
              cx="74"
              cy="15"
              r="9"
              fill="#ffda5e"
              stroke="#fff9cb"
              strokeWidth="1.4"
            />
            <path
              d="M52 23h18a4 4 0 0 0-5-4 5 5 0 0 0-10 0q-3 0-3 4"
              fill="white"
            />
            <path d="M83 13h11q-2-4-5-3-5-1-6 3" fill="#fffe" />
          </g>
          <g className="night-sky" fill="#fff7d9">
            <path d="M22 6a10 10 0 1 0 10 12A9.2 9.2 0 0 1 22 6" />
            <path d="m34 5 1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM8 13l.8 2.2L11 16l-2.2.8L8 19l-.8-2.2L5 16l2.2-.8Z" />
            <circle cx="15" cy="6" r=".8" />
            <circle cx="38" cy="18" r=".9" />
            <circle cx="59" cy="8" r="1" />
          </g>
          <path
            fill="var(--ridge)"
            d="M0 30 14 22 24 29 36 18 56 32 68 26 76 29 86 18 96 27V42H0Z"
          />
          <path
            fill="var(--snow)"
            d="m29 24 7-6 9 6-6-2-2 3-3-3Zm49 2 8-8 7 7-6-3-2 3-2-2Z"
          />
          <path fill="var(--ice)" d="M0 28Q20 36 42 30T96 30V42H0Z" />
          <path fill="var(--snow)" d="M0 34Q20 27 46 35T96 31V42H0Z" />
        </svg>
        <svg className="pull-star" width="18" height="40" viewBox="0 0 18 40">
          <path d="M9 0v29" stroke="#744920" strokeWidth="2" />
          <path
            d="M9 0v29"
            stroke="#ffee95"
            strokeDasharray="2 1"
            strokeWidth="1.7"
          />
          <path
            d="M9 25l2.4 4.6 5.1.9-3.7 3.6.8 5L9 36.7 4.4 39l.8-5-3.7-3.6 5.1-.9Z"
            fill="#ffcb44"
            stroke="#b36915"
            strokeLinejoin="round"
          />
          <path
            d="M4.6 31.1l2.9-.6 1.6-3.1"
            fill="none"
            stroke="#fff9ba"
            strokeLinecap="round"
          />
        </svg>
        <span className="polar-traveller">
          <span />
        </span>
      </span>
    </button>
  );
}

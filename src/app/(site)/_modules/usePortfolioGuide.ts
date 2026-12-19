import { useEffect, useRef, useState } from "react";

const stops = [
  {
    id: "projects",
    title: "Projects",
    note: "Pick a project. I’ll show you around!",
    action: "Launch the penguin’s rocket",
    reply: "Liftoff!",
  },
  {
    id: "hacktoberfest",
    title: "Open source",
    note: "High five for Hacktoberfest!",
    action: "High five the penguin",
    reply: "Nice one!",
  },
  {
    id: "skills",
    title: "Skills",
    note: "Pick a skill or help me catch this bug!",
    action: "Help the penguin debug",
    reply: "It landed on my beak!",
  },
  {
    id: "about",
    title: "About",
    note: "Need a hug?",
    action: "Hug the heart",
    reply: "One flipper hug, just for you!",
  },
  {
    id: "my-fun-facts",
    title: "Off the clock",
    note: "This is my song! Dance with me?",
    action: "Dance with the penguin",
    reply: "Okay, one more song.",
  },
  {
    id: "education",
    title: "Education",
    note: "Caps up! Pick a certificate to explore.",
    action: "Toss the graduation cap",
    reply: "Perfect landing!",
  },
  {
    id: "contacts",
    title: "Contact",
    note: "Who’s writing? Tell me your name!",
    action: "Toss the penguin’s letter",
    reply: "Catch!",
  },
];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function usePortfolioGuide(correction?: string) {
  const field = useRef<HTMLElement | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    field.current = correction ? document.getElementById(correction) : null;
    redraw.current?.();
  }, [correction]);
  const slot = useRef<HTMLDivElement>(null),
    dock = useRef<HTMLDivElement>(null);
  const [topic, setTopic] = useState<{
    section: number;
    title: string;
    line: string;
    source?: string;
    sourceLabel?: string;
  } | null>(null);
  const [index, setIndex] = useState(-1);
  const [crossing, setCrossing] = useState(false);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const anchor = slot.current,
      pet = dock.current;
    if (!anchor || !pet) return;
    const sections = stops
      .map((s) => document.getElementById(s.id))
      .filter((s): s is HTMLElement => s !== null);
    if (sections.length !== stops.length) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let active = -2,
      frame = 0,
      previousScroll = scrollY,
      pauseTimer = 0;
    // One selected item drives both the speech and the physical target.
    // Use delegated events so moving among links inside a card is seamless.
    let selected: HTMLElement | null = null;
    const story = sections[0].parentElement;
    if (!story) return;
    // Next can calculate a hash destination before :target is applied.
    // Resolve skipped sections before the router reads their positions.
    const prepareJump = (event: MouseEvent) => {
      if (event.target instanceof Element &&
          event.target.closest('a[href*="#"], .mobile-drawer button, header nav button')) {
        story.setAttribute("data-measuring", "");
      }
    };
    document.addEventListener("click", prepareJump, true);
    let selectedIndex = -1;
    function cardAt(target: EventTarget | null) {
      return target instanceof Element
        ? target.closest<HTMLElement>("[data-topic][data-guide]")
        : null;
    }
    let hoverTimer = 0;
    function select(card: HTMLElement | null) {
      window.clearTimeout(hoverTimer);
      if (card === selected) return;
      selected?.removeAttribute("data-explaining");
      selected = card;
      selected?.setAttribute("data-explaining", "");
      selectedIndex = card
        ? sections.findIndex((section) => section.contains(card))
        : -1;
      if (card) setOpen(true);
      setTopic(
        card
          ? {
              section: selectedIndex,
              title: card.dataset.topic!,
              line: card.dataset.guide!,
              source: card.dataset.source,
              sourceLabel: card.dataset.sourceLabel,
            }
          : null,
      );
      queue();
    }
    function hover(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const card = cardAt(event.target);
      if (selected?.dataset.source) {
        // Keep the link steady while crossing gaps and other chips en route.
        window.clearTimeout(hoverTimer);
        if (card && card !== selected)
          hoverTimer = window.setTimeout(() => select(card), 140);
        return;
      }
      select(card);
    }
    function leave(event: PointerEvent) {
      window.clearTimeout(hoverTimer);
      if (
        !selected?.dataset.source &&
        event.pointerType !== "touch" &&
        !cardAt(event.relatedTarget)
      )
        select(null);
    }
    function focus(event: FocusEvent) {
      const target =
        event.type === "focusin" ? event.target : event.relatedTarget;
      if (target instanceof Element && target.closest("[data-skill-source]"))
        return;
      select(cardAt(target));
    }
    function tap(event: MouseEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-skill-source]")
      )
        return;
      const card = cardAt(event.target);
      if (!card || story?.contains(card)) select(card);
      // Enter/Space on a skill moves focus to its link, outside the story.
      if (card?.dataset.source && event.detail === 0)
        pet
          ?.querySelector<HTMLAnchorElement>("[data-skill-source]")
          ?.focus({ preventScroll: true });
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") select(null);
      if (
        event.key === "Tab" &&
        selected &&
        event.target instanceof Element &&
        event.target.matches("[data-skill-source]")
      ) {
        event.preventDefault();
        selected.focus({ preventScroll: true });
      }
    }
    story.addEventListener("pointermove", hover);
    story.addEventListener("pointerout", leave);
    story.addEventListener("focusin", focus);
    story.addEventListener("focusout", focus);
    document.addEventListener("click", tap);
    document.addEventListener("keydown", dismiss);
    // All coordinates are relative to the original hero slot, including the walk
    // between two section margins. Never reparent or recreate the WebGL canvas.
    function draw() {
      if (!anchor || !pet) return;
      const scroll = scrollY;
      const delta = scroll - previousScroll;
      previousScroll = scroll;
      frame = 0;
      const origin = anchor.getBoundingClientRect();
      const viewport = document.documentElement.clientWidth;
      const narrow = viewport < 1024;
      const w = narrow
        ? Math.min(204, viewport * 0.435, Math.max(124, innerHeight * 0.32))
        : Math.min(330, viewport * 0.235);
      const h = w * 0.8;
      const lane = innerHeight * 0.55;
      const destination = Math.max(
        0,
        document.documentElement.scrollHeight - innerHeight,
      );
      const rects = sections.map((s) => s.getBoundingClientRect());
      const top = rects.map((r) => r.top + scrollY);
      const crossing = top.map((y, i) => {
        const end = Math.min(
          destination,
          y - (narrow ? 112 + h : Math.min(276, innerHeight * 0.34)),
        );
        // On phones, start shrinking while the full character is still
        // visible. Otherwise it scrolls behind the header before it turns.
        const length =
          narrow && i === 0
            ? end - Math.max(0, origin.top + scroll - 80)
            : Math.min(
                i === 0 ? 520 : 420,
                innerHeight * 0.52,
                i === 0 ? end : (y - top[i - 1]) * 0.78,
              );
        return clamp((scroll - end + length) / Math.max(1, length));
      });
      // Scroll position is the playhead. Each section has a plateau
      // where visitors can read and interact without triggering a crossing.
      const next = crossing.findIndex((progress) => progress < 1);
      if (delta && selected && !selected.contains(document.activeElement))
        select(null);
      const card = selected?.getBoundingClientRect();
      const guideTop = narrow ? 80 + h : 80;
      if (card && (card.bottom <= guideTop || card.top >= innerHeight))
        select(null);
      // A visible form correction uses the same gaze and flipper target
      // as a project card, without pinning the guide when scrolling away.
      const input = field.current?.getBoundingClientRect();
      const correctionBox =
        input && input.bottom > guideTop && input.top < innerHeight
          ? input
          : null;
      const explaining = (selected && card) || correctionBox;
      const route =
        selected && card
          ? selectedIndex
          : correctionBox
            ? stops.findIndex((stop) => stop.id === "contacts")
            : next < 0
              ? stops.length - 1
              : next -
                1 +
                (reduce.matches ? Math.round(crossing[next]) : crossing[next]);
      const chapter = Math.floor(route);
      const i = chapter + 1;
      const inTransit = route !== chapter;
      const side = (n: number) => (n % 2 === 0 ? 1 : -1);
      const place = (n: number) => {
        if (n < 0)
          return {
            x: origin.left,
            y: origin.top + scrollY,
            width: origin.width,
          };
        const r = rects[n];
        const x = narrow
          ? side(n) > 0
            ? 4
            : viewport - w - 4
          : side(n) > 0
            ? r.left - w - 14
            : r.right + 14;
        const y = narrow
          ? scrollY + 80
          : Math.min(
              top[n] + r.height - h - 2,
              Math.max(top[n] + 115, scroll + lane - h * 0.34),
            );
        return { x, y, width: w };
      };
      const from = place(chapter),
        to = place(inTransit ? i : chapter);
      const f = route - chapter;
      const ramp = ease(clamp(f / (narrow && i === 0 ? 0.32 : 0.16)));
      const land = ease(clamp((f - 0.84) / 0.16));
      const width = mix(from.width, to.width, ramp);
      // Keep the ground level between the margins. Round the corners
      // without accelerating through the middle of the crossing.
      const edge = 0.12;
      const along =
        (f < edge
          ? (f * f) / (2 * edge)
          : f > 1 - edge
            ? 1 - edge - (1 - f) ** 2 / (2 * edge)
            : f - edge / 2) /
        (1 - edge);
      const center = mix(from.x + from.width / 2, to.x + to.width / 2, along);
      const x = center - width / 2;
      const bridge = narrow ? scrollY + 80 : top[i] - h * 0.96 - 17;
      let y = inTransit ? mix(mix(from.y, bridge, ramp), to.y, land) : from.y;
      if (explaining) {
        // Aim at the visible part, even for a tall, partially clipped card.
        if (!narrow)
          y =
            scroll +
            Math.max(
              Math.min(248, innerHeight - h),
              Math.min(y - scroll, innerHeight - h),
            );
        const targetX = explaining.left + explaining.width / 2;
        const targetY =
          (Math.max(guideTop, explaining.top) +
            Math.min(innerHeight, explaining.bottom)) /
          2;
        pet.dataset.aimX = String(targetX - center);
        pet.dataset.aimY = String(targetY - (y - scroll + width * 0.52));
      } else {
        delete pet.dataset.aimX;
        delete pet.dataset.aimY;
      }
      if (delta || !inTransit || reduce.matches) {
        window.clearTimeout(pauseTimer);
        const walking = !!delta && inTransit && !reduce.matches;
        pet.toggleAttribute("data-walking", walking);
        pet.dataset.heading = String(
          walking
            ? Math.sign((to.x + to.width / 2 - from.x - from.width / 2) * delta)
            : 0,
        );
        if (walking) {
          pauseTimer = window.setTimeout(() => {
            pet.removeAttribute("data-walking");
            pet.dataset.heading = "0";
          }, 100);
        }
      }
      pet.dataset.unit = String(width);

      const current = inTransit ? i : chapter;

      const changed = current !== active;
      if (changed) {
        active = current;
        setIndex(current);
        pet.dataset.chapter = stops[current]?.id ?? "home";
        pet.dataset.side = side(current) > 0 ? "left" : "right";
      }
      if (changed || pet.hasAttribute("data-crossing") !== inTransit) {
        pet.toggleAttribute("data-crossing", inTransit);
        setCrossing(inTransit);
        if (!inTransit)
          pet.querySelector("button")?.dispatchEvent(new Event("guide-stop"));
      }
      if (current < 0) {
        pet.style.removeProperty("transform");
        pet.style.removeProperty("width");
      } else {
        pet.style.width = w + "px";
        const scale = width / w;
        // Let the compositor hold the phone guide below the header during
        // momentum scrolling. Only horizontal travel depends on each frame.
        const left = narrow ? x : x - origin.left;
        const topOffset = narrow ? 80 : y - scrollY - origin.top;
        pet.style.transform = `translate3d(${left}px,${topOffset}px,0) scale(${scale})`;
      }
      if (reduce.matches)
        pet.querySelector("button")?.dispatchEvent(new Event("guide-aim"));
      pet.dataset.pathX = String(x + width * 0.5);
      pet.dataset.pathY = String(y + width * 0.8);
      pet.toggleAttribute(
        "data-trail",
        inTransit && !narrow && f > 0.16 && f < 0.84,
      );
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    redraw.current = queue;
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    observer.observe(anchor);
    sections.forEach((s) => observer.observe(s));
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduce.addEventListener("change", queue);
    return () => {
      window.clearTimeout(pauseTimer);
      window.clearTimeout(hoverTimer);
      document.removeEventListener("click", prepareJump, true);
      story.removeAttribute("data-measuring");
      story.removeEventListener("pointermove", hover);
      story.removeEventListener("pointerout", leave);
      story.removeEventListener("focusin", focus);
      story.removeEventListener("focusout", focus);
      document.removeEventListener("click", tap);
      document.removeEventListener("keydown", dismiss);
      selected?.removeAttribute("data-explaining");
      cancelAnimationFrame(frame);
      redraw.current = null;
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduce.removeEventListener("change", queue);
    };
  }, []);
  return {
    slot,
    dock,
    open,
    setOpen,
    crossing,
    topic: index === topic?.section ? topic : null,
    stop: stops[index],
    next: stops[index + 1],
  };
}

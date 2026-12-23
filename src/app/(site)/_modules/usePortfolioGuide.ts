import { readingProject } from "./readingProject";
import { guideFrame, type GuideFrame } from "./guideFrame";
import { useEffect, useRef, useState } from "react";

const stops = [
  {
    id: "projects",
    title: "Projects",
    note: "Tap my rocket. I’ll handle the countdown.",
    action: "Launch the rocket",
    replies: [
      "Three, two, one… liftoff!",
      "There goes my smallest launch yet.",
      "Clear skies. We’re good to launch!",
    ],
  },
  {
    id: "hacktoberfest",
    title: "Open source",
    note: "Two years of Hacktoberfest. High five?",
    action: "High-five my flipper",
    replies: [
      "Right on the flipper!",
      "You’ve got good timing!",
      "Best part of a merge? The high five.",
    ],
  },
  {
    id: "experience",
    title: "Experience",
    note: "From spotting phishing emails to building AI agents.",
    action: "Wave hello",
    replies: [
      "Hello from the team!",
      "I’m the one with the bow tie.",
      "I’m still learning to type with flippers.",
    ],
  },
  {
    id: "skills",
    title: "Skills",
    note: "Pick a tool. I’ll show you where I used it.",
    action: "Run a little program on my terminal",
    replies: [
      "I made you a pixel heart.",
      "A little heart, straight from my terminal.",
      "That’s my version of “Hello, world!”",
    ],
  },
  {
    id: "about",
    title: "About",
    note: "A little of my story, and a hug if you’d like one.",
    action: "Give me a hug",
    replies: [
      "A little squeeze right back.",
      "I’m saving this hug for a rainy day.",
      "Stay a second. This is the cosy bit.",
    ],
  },
  {
    id: "my-fun-facts",
    title: "After hours",
    note: "I’m on the decks. Tap a record for a scratch.",
    action: "Scratch the record",
    replies: [
      "A little scratch, then back to the beat.",
      "That’s my favourite loop. Once more?",
      "Your turn on the decks!",
    ],
  },
  {
    id: "education",
    title: "Education",
    note: "I’ve got my degree. Watch the cap!",
    action: "Toss and catch my cap",
    replies: [
      "Up it goes… right back on my head!",
      "I practised that catch more than I’ll admit.",
      "The tassel still tickles.",
    ],
  },
  {
    id: "contacts",
    title: "Contact",
    note: "What’s on your mind? Drop me a note.",
    action: "Open the envelope",
    replies: [
      "A simple “hello” is a lovely start.",
      "I’ve left a little room for your questions.",
      "Tell me about the idea you keep coming back to.",
    ],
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
    automatic: boolean;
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
      position = NaN,
      previousFrame = 0,
      previousY = NaN,
      previousWidth = 0;
    // One selected item drives both the speech and the physical target.
    // Use delegated events so moving among links inside a card is seamless.
    let selected: HTMLElement | null = null;
    const story = sections[0].parentElement;
    if (!story) return;
    // Resolve skipped sections before the browser navigates to the hash.
    const prepareJump = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('a[href*="#"]')
      ) {
        story.setAttribute("data-measuring", "");
        invalidate();
      }
    };
    document.addEventListener("click", prepareJump, true);
    // Touch scrolling can end anywhere along a crossing. Finish the last
    // steps to a readable stop, then wait for fresh travel before leaving.
    let settleTimer = 0;
    let settledAt: number | null = null;
    const projects = Array.from(
      sections[0].querySelectorAll<HTMLElement>("[data-project][data-guide]"),
    );
    let following = false;
    let selectedIndex = -1;
    function cardAt(target: EventTarget | null) {
      return target instanceof Element
        ? target.closest<HTMLElement>("[data-topic][data-guide]")
        : null;
    }
    const hoverCapable = matchMedia("(any-hover: hover)");
    let hoverTimer = 0;
    let lastPointerX = NaN,
      lastPointerY = NaN;
    function select(card: HTMLElement | null, automatic = false) {
      window.clearTimeout(hoverTimer);
      if (card === selected && (!automatic || following)) return;
      selected?.removeAttribute("data-explaining");
      selected = card;
      following = automatic && !!card;
      selected?.setAttribute("data-explaining", "");
      selectedIndex = card
        ? sections.findIndex((section) => section.contains(card))
        : -1;
      if (card && !automatic) setOpen(true);
      setTopic(
        card
          ? {
              section: selectedIndex,
              automatic,
              title: card.dataset.topic!,
              line: automatic
                ? card.dataset.scrollNote ?? card.dataset.guide!
                : card.dataset.guide!,
              source: card.dataset.source,
              sourceLabel: card.dataset.sourceLabel,
            }
          : null,
      );
      queue();
    }
    function hover(event: PointerEvent) {
      // Touch-only WebKit can synthesize mouse movement after a tap.
      if (
        event.pointerType !== "pen" &&
        (event.pointerType !== "mouse" || !hoverCapable.matches)
      )
        return;
      // Some browsers dispatch pointer events for content passing under
      // a stationary cursor. Only a deliberate movement should retarget.
      if (
        Math.abs(event.clientX - lastPointerX) < 1 &&
        Math.abs(event.clientY - lastPointerY) < 1
      )
        return;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      if (previousScroll !== scrollY) return;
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
      if (event.detail) {
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
      }
      if (
        event.target instanceof Element &&
        event.target.closest("[data-skill-source]")
      )
        return;
      const card = cardAt(event.target);
      if (!card && following) return;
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
    // The iOS keyboard can resize only the visual viewport. Reposition the
    // active field once after focus or a resize, never on a manual scroll.
    const visual = window.visualViewport;
    let revealField = false;
    function viewportChanged() {
      revealField = true;
      invalidate();
    }
    // Cache document coordinates, not viewport rectangles. A section can
    // resize as content-visibility reveals it, moving every later stop.
    function measure(scroll: number) {
      const rects = sections.map((section) => section.getBoundingClientRect());
      return {
        rects,
        top: rects.map((rect) => rect.top + scroll),
        destination: Math.max(
          0,
          document.documentElement.scrollHeight - innerHeight,
        ),
      };
    }
    let geometry: ReturnType<typeof measure> | undefined;
    function invalidate() {
      geometry = undefined;
      queue();
    }
    // Keep one canvas mounted from the hero through the final section.
    function draw(now: number) {
      if (!anchor || !pet) return;
      const scroll = scrollY;
      const delta = scroll - previousScroll;
      previousScroll = scroll;
      frame = 0;
      const origin = anchor.getBoundingClientRect();
      const viewport = document.documentElement.clientWidth;
      const narrow = viewport < 1024;
      const focused =
        narrow &&
        document.activeElement instanceof HTMLElement &&
        document.activeElement.matches("#contacts input, #contacts textarea")
          ? document.activeElement
          : null;
      const screenHeight =
        focused && visual && visual.scale === 1 ? visual.height : innerHeight;
      const typing =
        !!focused && (screenHeight < 540 || innerHeight - screenHeight > 110);
      const offset = typing ? (visual?.offsetTop ?? 0) : 0;
      const landscape = narrow && viewport >= 600 && innerHeight <= 540;
      const compact = landscape || typing;
      const topInset = offset + (compact ? 10 : 80);
      const toolbar = landscape && !typing ? 222 : 0;
      // Portrait phones read under a pinned strip: keep the guide small so
      // it leaves most of the screen to the content. Landscape keeps its
      // own row beside the header tools. Mirror changes in globals.css.
      const w = narrow
        ? landscape
          ? Math.min(224, viewport * 0.46, Math.max(132, screenHeight * 0.32))
          : Math.min(224, viewport * 0.3, Math.max(96, screenHeight * 0.15))
        : Math.min(330, viewport * 0.235);
      const h = w * 0.8;
      // Pin the top of the model and follow the dance button with its feet.
      // The phone hero remains fully interactive until the button scrolls out.
      const tuck = narrow ? Math.max(0, origin.height - h) : 0;
      const tucked = Math.min(tuck, Math.max(0, 80 - origin.top));
      const homeWidth =
        tucked === tuck && tuck > 0 ? w : origin.width - tucked / 0.8;
      const lane = innerHeight * 0.55;
      geometry ??= measure(scroll);
      const { rects, top, destination } = geometry;
      function progressAt(y: number, i: number) {
        const end = Math.min(
          destination,
          y - (narrow ? topInset + 32 + h : Math.min(276, innerHeight * 0.34)),
        );
        // The phone hero reaches the sticky header before the next section
        // comes into view. Dock within the space freed by shrinking it.
        if (narrow && i === 0) {
          const start = Math.max(0, origin.top + scroll - 80) + tuck;
          return clamp((scroll - start) / 72);
        }
        const length = Math.min(
          i === 0 ? 520 : 420,
          innerHeight * 0.52,
          i === 0 ? end : (y - top[i - 1]) * 0.78,
        );
        return clamp((scroll - end + length) / Math.max(1, length));
      }
      // Only the first unfinished crossing affects the guide.
      let progress = 0;
      let next = -1;
      for (let i = 0; i < top.length; i++) {
        progress = progressAt(top[i], i);
        if (progress < 1) {
          next = i;
          break;
        }
      }
      const guideTop = narrow ? topInset + h : 80;
      const screenBottom = offset + screenHeight;
      // Keep deliberate taps and keyboard focus until the page moves.
      // Read card boxes only while the single-column project list is visible.
      if (delta || following || !selected) {
        const track =
          (viewport < 768 || landscape) &&
          top[0] - scroll < screenBottom &&
          top[0] + rects[0].height - scroll > guideTop;
        const index = track
          ? readingProject(
              projects.map((project) => project.getBoundingClientRect()),
              selected ? projects.indexOf(selected) : -1,
              guideTop + 6,
              screenBottom,
            )
          : -1;
        if (delta) window.clearTimeout(hoverTimer);
        const project = projects[index] ?? null;
        if (project !== selected || (project && !following))
          select(project, true);
      }
      const card = selected?.getBoundingClientRect();
      if (revealField && focused && typing) {
        const fieldRect = focused.getBoundingClientRect();
        const space = screenHeight < 290 ? offset : guideTop + 6;
        // Include the label above and leave a line for validation below.
        const label = Math.min(
          34,
          Math.max(0, screenBottom - space - fieldRect.height - 12),
        );
        const shift = Math.min(
          fieldRect.top - space - label,
          Math.max(0, fieldRect.bottom - screenBottom + 48),
        );
        if (Math.abs(shift) > 1) {
          window.scrollBy({ top: shift, behavior: "instant" });
        }
      }
      revealField = false;
      if (card && (card.bottom <= guideTop || card.top >= innerHeight))
        select(null);
      // A visible form correction uses the same gaze and flipper target
      // as a project card, without pinning the guide when scrolling away.
      const input = field.current?.getBoundingClientRect();
      const correctionBox =
        input && input.bottom > guideTop && input.top < screenBottom
          ? input
          : null;
      const explaining = (selected && card) || correctionBox;
      let target =
        selected && card
          ? selectedIndex
          : correctionBox
            ? stops.findIndex((stop) => stop.id === "contacts")
            : next < 0
              ? stops.length - 1
              : next -
                1 +
                (reduce.matches ? Math.round(progress) : progress);
      if (
        narrow &&
        !explaining &&
        !reduce.matches &&
        next >= 0 &&
        progress > 0
      ) {
        const landing = next === 0 || progress >= 0.5 ? next : next - 1;
        if (settledAt === landing) {
          target = landing;
        } else {
          settledAt = null;
          if (delta || !settleTimer) {
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => {
              settleTimer = 0;
              settledAt = landing;
              queue();
            }, 105);
          }
        }
      } else {
        window.clearTimeout(settleTimer);
        settleTimer = 0;
        settledAt = null;
      }
      // Filter wheel impulses in section space. Snap on deep links, large
      // jumps and focus changes so the guide never walks through skipped text.
      const previous = position;
      const snap =
        reduce.matches ||
        !!explaining ||
        previousWidth !== viewport ||
        Math.abs(delta) > innerHeight * 0.85 ||
        Math.abs(target - previous) > 1;
      const dt = Math.min(32, Math.max(1, now - previousFrame));
      // A wheel tick can cover a quarter of the crossing in one event.
      // Limit catch-up speed to keep the walk readable at low frame rates.
      const blend = 1 - Math.exp(-dt / (narrow ? 57 : 100));
      previousFrame = now;
      previousWidth = viewport;
      position =
        snap || Math.abs(target - previous) < 0.001
          ? target
          : previous +
            Math.sign(target - previous) *
              Math.min(
                Math.abs(target - previous) * blend,
                dt / (narrow ? 400 : 580),
              );
      if (position !== target) queue();
      const route = position;
      const nearest = Math.round(route);
      // Stow over the first part of a crossing, walk with free paws in
      // the middle, then reach for the destination prop. Reversible.
      const previousSkill = layout.skill;
      const previousAimX = layout.aimX;
      const previousAimY = layout.aimY;
      layout.skill = selected?.dataset.topic ?? "";
      layout.nearest = stops[nearest]?.id ?? "";
      layout.proximity =
        nearest < 0 ? 0 : clamp(1 - Math.abs(route - nearest) / 0.42);
      const chapter = Math.floor(route);
      const i = chapter + 1;
      const inTransit = route !== chapter;
      const side = (n: number) => (n % 2 === 0 ? 1 : -1);
      const place = (n: number) => {
        if (n < 0)
          return {
            x: origin.left + (origin.width - homeWidth) / 2,
            y: origin.top + scroll + tucked,
            width: homeWidth,
          };
        const r = rects[n];
        const x = narrow
          ? side(n) > 0
            ? 4
            : viewport - toolbar - w - 4
          : side(n) > 0
            ? r.left - w - 14
            : r.right + 14;
        const y = narrow
          ? scroll + topInset
          : Math.min(
              top[n] + r.height - h - 2,
              Math.max(top[n] + 115, scroll + lane - h * 0.34),
            );
        return { x, y, width: w };
      };
      const from = place(chapter),
        to = inTransit ? place(i) : from;
      const f = route - chapter;
      const docking = narrow && i === 0 && inTransit;
      const ramp = docking ? f : ease(clamp(f / 0.25));
      const land = ease(clamp((f - 0.75) / 0.25));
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
      const bridge = narrow ? scroll + topInset : top[i] - h * 0.96 - 17;
      let y = inTransit ? mix(mix(from.y, bridge, ramp), to.y, land) : from.y;
      if (docking) y = Math.max(bridge, y);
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
            Math.min(screenBottom, explaining.bottom)) /
          2;
        layout.aimX = targetX - center;
        layout.aimY = targetY - (y - scroll + width * 0.52);
      } else {
        layout.aimX = layout.aimY = undefined;
      }
      // Smooth the vertical move onto and off the bridge in viewport
      // coordinates. The mobile lane stays pinned under the header.
      const screenY = y - scroll;
      if (
        !snap &&
        !narrow &&
        route >= 0 &&
        Math.abs(screenY - previousY) > 0.5
      ) {
        y = scroll + mix(previousY, screenY, blend);
        queue();
      }
      previousY = y - scroll;
      const walking = !snap && inTransit && route !== previous;
      pet.toggleAttribute("data-walking", walking);
      pet.toggleAttribute("data-snap", snap);
      layout.heading = walking
        ? Math.sign(
            (to.x + to.width / 2 - from.x - from.width / 2) * (route - previous),
          )
        : 0;
      // Clear the walking state on the frame after settling mid-crossing.
      if (walking && position === target) queue();
      layout.unit = width;
      layout.pathX = center;
      layout.pathY = y + width * 0.8;
      layout.anchorLeft = origin.left;
      layout.anchorTop = origin.top;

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
      // Keep the frosted reading area stationary. It must not move or scale
      // with the character, especially on iOS during a direction change.
      const guiding = narrow && current >= 0;
      anchor.toggleAttribute("data-guiding", guiding);
      anchor.toggleAttribute("data-compact", guiding && compact);
      anchor.toggleAttribute("data-editing", guiding && typing);
      anchor.toggleAttribute(
        "data-cramped",
        guiding && typing && screenHeight < 290,
      );
      if (guiding) {
        anchor.style.setProperty("--guide-height", guideTop + 6 + "px");
        anchor.style.setProperty("--toolbar", toolbar + "px");
        // 100vw includes a classic scrollbar; size the bubble to the
        // visible width so its close button is never pushed off-screen.
        anchor.style.setProperty("--viewport", viewport + "px");
      }
      pet.toggleAttribute(
        "data-tucked",
        narrow && current < 0 && origin.top < 132,
      );
      if (current < 0) {
        if (tucked) {
          const offset = (origin.width - homeWidth) / 2;
          pet.style.transform = `translate3d(${offset}px,${tucked}px,0) scale(${homeWidth / origin.width})`;
        } else {
          pet.style.removeProperty("transform");
        }
        pet.style.removeProperty("width");
      } else {
        // Downsample the full hero canvas during the approach. Never
        // stretch a small buffer or reallocate it on every scroll frame.
        const bufferWidth = docking && width > w ? origin.width : w;
        pet.style.width = bufferWidth + "px";
        const scale = width / bufferWidth;
        // Use viewport coordinates throughout the walk. Otherwise a wheel
        // tick moves the parent first and the guide snaps back a frame later.
        pet.style.transform = `translate3d(${x}px,${y - scroll}px,0) scale(${scale})`;
      }
      // A still pose moves via CSS. Only redraw the canvas for a new
      // target within a stop. Changing stops already triggers guide-stop.
      if (
        reduce.matches &&
        !changed &&
        (previousSkill !== layout.skill ||
          previousAimX !== layout.aimX ||
          previousAimY !== layout.aimY)
      )
        pet.querySelector("button")?.dispatchEvent(new Event("guide-aim"));
      pet.toggleAttribute(
        "data-trail",
        inTransit && !docking && f > 0.16 && f < 0.84,
      );
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const layout: GuideFrame = {
      nearest: "",
      skill: "",
      proximity: 0,
      pathX: NaN,
      pathY: NaN,
      unit: 0,
      heading: 0,
      aimX: undefined,
      aimY: undefined,
      anchorLeft: 0,
      anchorTop: 0,
      flush(now: number) {
        if (frame && previousFrame < now) {
          cancelAnimationFrame(frame);
          draw(now);
        }
      },
    };
    guideFrame.set(pet, layout);
    redraw.current = queue;
    const observer = new ResizeObserver(invalidate);
    observer.observe(document.body);
    observer.observe(anchor);
    observer.observe(story);
    sections.forEach((s) => observer.observe(s));
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", viewportChanged);
    window.addEventListener("hashchange", invalidate);
    visual?.addEventListener("resize", viewportChanged);
    visual?.addEventListener("scroll", queue);
    story.addEventListener("focusin", viewportChanged);
    story.addEventListener("focusout", queue);
    reduce.addEventListener("change", queue);
    return () => {
      window.clearTimeout(hoverTimer);
      window.clearTimeout(settleTimer);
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
      guideFrame.delete(pet);
      redraw.current = null;
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", viewportChanged);
      window.removeEventListener("hashchange", invalidate);
      visual?.removeEventListener("resize", viewportChanged);
      visual?.removeEventListener("scroll", queue);
      story.removeEventListener("focusin", viewportChanged);
      story.removeEventListener("focusout", queue);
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

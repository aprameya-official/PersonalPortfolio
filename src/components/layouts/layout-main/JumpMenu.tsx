import { penguinCue } from "@/utils/penguinCue";
import { useEffect, useRef, useState } from "react";

import { sections } from "./sections";
const destinations = sections.map(([id, title]) => ({ id, title }));
type Result = { id: string; title: string; card?: HTMLElement };

export default function JumpMenu() {
  const navigating = useRef(false);
  const modal = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [mac, setMac] = useState(false);
  const [cards, setCards] = useState<Result[]>([]);
  const term = query
    .replace(/^[#~\/ ]+/, "")
    .trim()
    .toLowerCase();
  const matches: Result[] = term
    ? [
        ...destinations.filter(({ id, title }) =>
          (id + " " + title).toLowerCase().includes(term),
        ),
        ...cards.filter(({ title }) => title.toLowerCase().includes(term)),
      ]
    : destinations;

  function open() {
    // Search what is actually on this page. Keep the project and skill
    // content out of the header bundle, and skip indexing until requested.
    setCards(
      Array.from(
        document.querySelectorAll<HTMLElement>("main [data-topic][data-guide]"),
        (card) => ({
          card,
          id: card.closest("#certifications,section[id]")?.id || "projects",
          title:
            card.querySelector(".credential-title")?.textContent ||
            card.dataset.topic!,
        }),
      ),
    );
    modal.current?.showModal();
  }

  function jump(card: HTMLElement) {
    const target = card.matches("button")
      ? card
      : card.querySelector<HTMLElement>("button,a");
    if (!target) return;
    card.scrollIntoView({ behavior: "instant", block: "center" });
    // Let the guide finish its scroll update before the new focus selects
    // the topic. Jumping to a result must never activate an external URL.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => target.focus({ preventScroll: true })),
    );
  }

  useEffect(() => {
    setMac(/Mac|iPad|iPhone/.test(navigator.platform));
    function shortcut(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        type="button"
        className="jump-key"
        aria-keyshortcuts="Control+k Meta+k"
        title="Jump to section (Ctrl or ⌘ + K)"
        onClick={open}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" />
        </svg>
        <span className="sr-only">Jump to section</span>
        <kbd>{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        className="shell-dialog jump-menu"
        ref={modal}
        aria-label="Jump to section"
        onClose={() => {
          setQuery("");
          if (!navigating.current) penguinCue("shortcut");
          navigating.current = false;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <form method="dialog">
          <span aria-hidden>❯</span>
          <input
            aria-label="Search sections, projects and skills"
            placeholder="Search this page…"
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (
                !e.nativeEvent.isComposing &&
                ["Enter", "ArrowDown", "ArrowUp"].includes(e.key)
              ) {
                e.preventDefault();
                const first = modal.current?.querySelector<HTMLAnchorElement>(
                  e.key === "ArrowUp" ? "a:last-child" : "a",
                );
                if (e.key === "Enter") first?.click();
                else first?.focus();
              }
            }}
          />
          <button aria-label="Close menu">×</button>
        </form>
        <nav
          aria-label="Section shortcuts"
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const item = e.target as HTMLElement;
            const next =
              e.key === "ArrowDown"
                ? item.nextElementSibling
                : item.previousElementSibling;
            if (next instanceof HTMLElement) next.focus();
            else modal.current?.querySelector("input")?.focus();
          }}
        >
          {matches.map(({ id, title, card }) => (
            <a
              key={id + title}
              href={"/#" + id}
              onClick={(event) => {
                navigating.current = true;
                modal.current?.close();
                if (card) {
                  event.preventDefault();
                  jump(card);
                }
              }}
            >
              <span>{title}</span>
              <small>~/{id}</small>
            </a>
          ))}
          {!matches.length && (
            <p role="status">No matches. Try a shorter name.</p>
          )}
        </nav>
      </dialog>
    </>
  );
}

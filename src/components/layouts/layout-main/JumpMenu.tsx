import { penguinCue } from "@/utils/penguinCue";
import { useEffect, useRef, useState } from "react";

const destinations = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["hacktoberfest", "Open source"],
  ["skills", "Tech stack"],
  ["about", "About me"],
  ["my-fun-facts", "Outside work"],
  ["education", "Education"],
  ["certifications", "Certificates"],
  ["contacts", "Contact"],
];

export default function JumpMenu() {
  const navigating = useRef(false);
  const modal = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const matches = destinations.filter(([id, title]) =>
    (id + " " + title).toLowerCase().includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        modal.current?.showModal();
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
        onClick={() => modal.current?.showModal()}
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
        <kbd>Ctrl K</kbd>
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
          <span aria-hidden>cd</span>
          <input
            aria-label="Find a section"
            placeholder="Find a section…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "ArrowDown") {
                e.preventDefault();
                const first = modal.current?.querySelector("a");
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
          {matches.map(([id, title]) => (
            <a
              key={id}
              href={"/#" + id}
              onClick={() => {
                navigating.current = true;
                modal.current?.close();
              }}
            >
              <span>{title}</span>
              <small>~/{id}</small>
            </a>
          ))}
          {!matches.length && <p>No matching sections</p>}
        </nav>
      </dialog>
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LINK_LIST } from "./Header";

export default function NavMobile({
  activeSection,
}: {
  activeSection: string;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 1024px)");
    const close = () => drawer.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <nav className="lg:hidden" aria-label="Mobile navigation">
      <button
        onClick={() => {
          drawer.current?.showModal();
          setOpen(true);
        }}
        type="button"
        aria-label="Toggle navigation"
        aria-haspopup="dialog"
        aria-controls="mobile-navigation"
        aria-expanded={open}
        className="grid size-11 place-items-center"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
          <path
            d="M2 8h20M8 16h14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <dialog
        id="mobile-navigation"
        ref={drawer}
        className="mobile-drawer"
        aria-label="Portfolio sections"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          ) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="drawer-heading">
          <span>
            ~/aprameya <b>❯</b> ls
          </span>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => drawer.current?.close()}
          >
            ×
          </button>
        </div>
        <ul>
          {LINK_LIST.map(({ title, linkTo }) => (
            <li key={linkTo}>
              <Link
                href={linkTo}
                aria-current={
                  activeSection === linkTo.slice(2) ? "location" : undefined
                }
                onClick={() => drawer.current?.close()}
              >
                <span aria-hidden>#</span>
                {title}
                <span aria-hidden>↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </dialog>
    </nav>
  );
}

import type { ContactCue } from "./Contacts";
import Link from "next/link";
import Penguin from "./Penguin";

export default function Landing({ contact }: { contact: ContactCue }) {
  return (
    <section id="home" className="hero scroll-mt-20">
      <div className="hero-copy">
        <div className="shell-line" aria-hidden="true">
          <span>~/aprameya</span> <b>❯</b> <code>whoami</code>
          <i />
        </div>
        <h1>
          Aprameya
          <br />
          <span>Pattnaik</span>
          <em>.</em>
        </h1>
        <h2>
          Software Developer <span className="text-accent">@Politikos</span>
        </h2>
        <p>
          I build AI agents and developer tools with Python, FastAPI, TypeScript
          and Next.js.
        </p>
        <div className="hero-actions">
          <Link href="/#projects" className="action primary">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18" />
            </svg>
            View projects
          </Link>
          <Link href="/#contacts" className="action">
            Contact me
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5 19 19 5M6 5h13v13" />
            </svg>
          </Link>
        </div>
        <a className="contributor" href="#hacktoberfest">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden
          >
            <circle cx="6" cy="5" r="2.5" />
            <circle cx="6" cy="19" r="2.5" />
            <circle cx="18" cy="5" r="2.5" />
            <path d="M6 8v8m12-8c0 5-12 3-12 8" />
          </svg>
          Open source contributor
        </a>
      </div>
      <div className="hero-art">
        <Penguin contact={contact} />
        <div className="music-note">
          <span aria-hidden>
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} />
            ))}
          </span>
          Coding playlist
        </div>
      </div>
    </section>
  );
}

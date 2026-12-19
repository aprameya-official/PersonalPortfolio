import type { ContactCue } from "./Contacts";
import Link from "next/link";
import Penguin from "./Penguin";

export default function Landing({ contact }: { contact: ContactCue }) {
  return (
    <section id="home" className="hero scroll-mt-20">
      <div className="hero-copy">
        <a href="#hacktoberfest" className="contributor">
          <svg
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />
          </svg>
          Open source contributor
        </a>
        <h1>
          I’m Aprameya
          <br />
          Pattnaik<span className="text-accent">.</span>
        </h1>
        <h2>
          Software Developer at <span className="text-accent">Politikos</span>
        </h2>
        <p>
          I build AI agents and developer tools in Hyderabad. I work with Python
          and FastAPI on the backend and TypeScript and Next.js on the web.
        </p>
        <div className="hero-actions">
          <Link href="/#contacts">
            Contact me <span aria-hidden>↗</span>
          </Link>
          <Link href="/#projects">
            View projects <span aria-hidden>↓</span>
          </Link>
        </div>
      </div>
      <div className="hero-art">
        <Penguin contact={contact} />
        <div className="music-note">
          <span aria-hidden>
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} />
            ))}
          </span>
          My coding playlist is always on
        </div>
      </div>
    </section>
  );
}

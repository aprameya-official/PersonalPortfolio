import Link from "next/link";
import type { ReactNode } from "react";
import ThemeButton from "./ThemeButton";

export default function LayoutMain({children}: {children: ReactNode}) {
  return <div className="folio">
    <header><div className="wrap bar">
      <Link className="brand" href="/" aria-label="Aprameya Pattnaik home">
        <svg width="42" height="36" viewBox="0 0 42 36" aria-hidden="true" fill="currentColor">
          <path d="M0 32 15 4h7L7 32Zm11 0L26 4h7a9 9 0 0 1 0 18h-6l3-6h3a3 3 0 1 0 0-6h-3L18 32Z"/>
        </svg>
      </Link>
      <nav><Link href="/projects">Projects</Link><Link href="/about">About</Link><Link href="/#contacts">Contact</Link></nav>
      <ThemeButton />
    </div></header>
    <main className="wrap">{children}</main>
    <footer className="wrap"><span>© {new Date().getFullYear()} Aprameya Pattnaik</span>
      <div className="links"><a href="https://github.com/aprameya-official">GitHub ↗</a><a href="https://www.linkedin.com/in/aprameya-pattnaik-a27943174/">LinkedIn ↗</a><a href="https://dev.to/apremeya">DEV ↗</a><a href="https://leetcode.com/u/pattnaikaprameya/">LeetCode ↗</a><a href="https://www.buymeacoffee.com/Aprameya">Support ↗</a></div>
    </footer>
  </div>;
}

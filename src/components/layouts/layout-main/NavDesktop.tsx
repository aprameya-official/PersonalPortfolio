import Link from "next/link";
import { LINK_LIST } from "./Header";

const NavDesktop = ({ activeSection }: { activeSection: string }) => {
  return (
    <nav aria-label="Main navigation" className="desktop-nav hidden lg:block">
      <ul className="flex items-center">
        {LINK_LIST.map((x, i) => (
          <li key={i}>
            <Link
              href={x.linkTo}
              aria-current={
                activeSection === x.linkTo.slice(2) ? "location" : undefined
              }
              className="nav-link"
            >
              <span aria-hidden>#</span>
              {x.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default NavDesktop;

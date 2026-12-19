import Link from "next/link";
import { LINK_LIST } from "./Header";

const NavDesktop = ({ activeSection }: { activeSection: string }) => {
  return (
    <nav className="hidden lg:block">
      <ul className="flex items-center">
        {LINK_LIST.map((x, i) => (
          <li key={i}>
            <Link
              href={x.linkTo}
              className={[
                "code-label px-4 py-3 block text-[14px] font-medium transition-colors",
                activeSection === x.linkTo.replace("/#", "")
                  ? "text-accent active-nav"
                  : "text-gray",
                "hover:text-accent",
              ].join(" ")}
            >
              <span className="text-accent">#</span>
              {x.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default NavDesktop;

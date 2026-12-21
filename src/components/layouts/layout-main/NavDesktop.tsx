import { sections } from "./sections";

const NavDesktop = ({ activeSection }: { activeSection: string }) => {
  const current =
    sections.find(([id]) => id === activeSection)?.[2] ?? activeSection;
  return (
    <nav aria-label="Main navigation" className="desktop-nav hidden lg:block">
      <ul className="flex items-center">
        {sections
          .filter(([, , parent]) => !parent)
          .map(([id, title]) => (
            <li key={id}>
              <a
                href={"/#" + id}
                aria-current={current === id ? "location" : undefined}
                className="nav-link"
              >
                <span aria-hidden>#</span>
                {title.toLowerCase()}
              </a>
            </li>
          ))}
      </ul>
    </nav>
  );
};

export default NavDesktop;

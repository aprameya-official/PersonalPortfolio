import { skillSources } from "@/constants/skillSources";
import { stack } from "@/constants/skills";

const concepts: Record<string, string> = {
  "@agent": "M12 3v4M5 7h14v13H5zM9 12v2m6-2v2M2 12v4m20-4v4",
  "@book": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "@search": "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 11l3-4 3 4",
  "@database":
    "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  "@api": "m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18",
  "@test": "M9 3h6m-5 0v7l-6 10h16l-6-10V3M8 14h8",
  "@shield": "M12 2 3 6q0 11 9 16 9-5 9-16zM8 12l3 3 5-6",
  "@monitor": "M2 12h5l3-8 4 16 3-8h5",
};
function Mark({ icon }: { icon: string }) {
  if (concepts[icon])
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        width="19"
        height="19"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-accent"
      >
        <path d={concepts[icon]} />
      </svg>
    );
  const mono = [
    "model-context-protocol-icon",
    "openai-icon",
    "vercel-icon",
    "prisma",
    "nextjs-icon",
    "oauth",
    "github-icon",
    "threejs",
  ].includes(icon);
  return (
    // Static SVGs need no image loader or per-icon hydration callbacks.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={"/icons/tech/" + icon + ".svg"}
      alt=""
      width={19}
      height={19}
      loading="lazy"
      decoding="async"
      className={"size-[19px] object-contain " + (mono ? "dark:invert" : "")}
    />
  );
}
export default function Skills() {
  return (
    <section id="skills" className="scroll-mt-[6rem]">
      <div className="flex items-center gap-4 mb-5">
        <h2 className="text-32 font-medium">
          <a href="#skills">
            <span className="text-accent">#</span>skills
          </a>
        </h2>
        <div className="h-px flex-1 bg-accent max-w-[255px]" />
      </div>
      <p className="text-gray max-w-[66ch] mb-7 leading-7">
        I built this portfolio with Next.js, TypeScript and Tailwind CSS, and
        animated the penguin in Three.js. Select a tool to explore the code or a
        project walkthrough.
      </p>
      <dl className="border-b border-gray">
        {stack.map(([group, tools]) => (
          <div
            key={group}
            className="grid sm:grid-cols-[9.5rem_1fr] items-baseline gap-x-5 gap-y-2 border-t border-gray py-4"
          >
            <dt className="text-[15px] font-semibold">{group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-2 gap-y-1.5">
                {tools.map(([tool, icon, guide]) => (
                  <li key={tool}>
                    <button
                      type="button"
                      className="tech-mark"
                      data-topic={tool}
                      data-guide={guide}
                      data-source={skillSources[tool].href}
                      data-source-label={skillSources[tool].label}
                      aria-label={tool + " — view project example on GitHub"}
                    >
                      <Mark icon={icon} />
                      {tool}
                    </button>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <a
        className="action compact mt-5"
        target="_blank"
        rel="noopener noreferrer"
        href="https://www.linkedin.com/in/aprameya-pattnaik-a27943174/details/skills/"
      >
        View skills on LinkedIn ↗
      </a>
    </section>
  );
}

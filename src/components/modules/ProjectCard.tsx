import { Img } from "@/components/elements";
import type { PROJECTS } from "@/constants/projects";

export default function ProjectCard({
  project,
}: {
  project: (typeof PROJECTS)[number];
}) {
  const { title, desc, link, github, stack, img_src } = project;
  if (project.featured) {
    return (
      <article
        data-project={title}
        data-topic={title}
        data-guide={project.guide}
        className="col-span-full grid items-center border border-gray rounded-2xl overflow-hidden bg-secondary/40 dark:bg-secondary-dark/50 lg:grid-cols-5"
      >
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="lg:col-span-3"
        >
          <Img
            src={img_src}
            width="1915"
            height="907"
            className="w-full h-auto"
            alt="ZapCODE homepage — Build custom apps, go live in minutes"
          />
        </a>
        <div className="flex flex-col gap-3 p-5 lg:col-span-2 lg:p-7">
          <p className="text-sm uppercase tracking-widest">
            <span className="text-accent">#</span>Featured project
          </p>
          <h3 className="text-32 font-medium">{title}</h3>
          <p className="text-gray">{desc}</p>
          <div className="flex flex-wrap items-center gap-x-4 mt-2 text-sm font-medium">
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-accent/10 text-accent px-4 py-2 hover:bg-accent/20"
            >
              Visit ZapCODE ↗
            </a>
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 underline underline-offset-4"
            >
              GitHub showcase ↗
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-project={title}
      data-topic={title}
      data-guide={project.guide}
      className="flex min-w-0 flex-col border border-gray rounded-2xl overflow-hidden bg-secondary/40 dark:bg-secondary-dark/50"
    >
      <Img
        src={img_src}
        width="1440"
        height="810"
        alt={title + " preview"}
        className="w-full h-auto aspect-video object-cover object-top"
      />
      {stack && (
        <p className="border-y border-gray px-4 py-1 text-sm text-gray">
          {stack.join(" · ")}
        </p>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-24 font-medium">{title}</h3>
        <p className="text-gray mb-2">{desc}</p>
        <div className="mt-auto flex flex-wrap items-center gap-4 text-sm font-medium">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={title + " live demo"}
              className="rounded-xl bg-accent/10 text-accent px-4 py-2 hover:bg-accent/20"
            >
              Live demo ↗
            </a>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={title + " on GitHub"}
              className="py-3 underline underline-offset-4"
            >
              GitHub ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

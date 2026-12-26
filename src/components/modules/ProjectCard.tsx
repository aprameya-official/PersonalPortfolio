import Img from "@/components/elements/Img";
import type { PROJECTS } from "@/constants/projects";

export default function ProjectCard({
  project,
  heading: Heading = "h3",
}: {
  heading?: "h2" | "h3";
  project: (typeof PROJECTS)[number];
}) {
  const { title, desc, link, github, stack, img_src } = project;
  if (project.featured) {
    return (
      <article
        data-project={title}
        data-topic={title}
        data-guide={project.guide}
        data-scroll-note={project.scrollNote}
        className="col-span-full grid items-center project-entry gap-6 lg:grid-cols-5"
      >
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open ZapCODE to build a web app"
          className="lg:col-span-3 project-preview"
        >
          <Img
            src={img_src}
            width="1440"
            height="682"
            previewSizes="(min-width: 1024px) 580px, (min-width: 768px) 738px, calc(100vw - 30px)"
            className="w-full h-auto rounded-2xl"
            alt=""
          />
        </a>
        <div className="flex flex-col gap-3 lg:col-span-2">
          <p className="code-label text-xs uppercase tracking-widest">
            <span className="text-accent">#</span>Featured project
          </p>
          <Heading className="project-title text-32 font-medium">
            {title}
          </Heading>
          <p className="text-gray">{desc}</p>
          <div className="flex flex-wrap items-center gap-2 mt-2 text-sm font-medium">
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="action compact primary"
            >
              Try ZapCODE ↗
            </a>
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="action compact"
            >
              View showcase ↗
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-project={title}
      tabIndex={-1}
      data-topic={title}
      data-guide={project.guide}
      data-scroll-note={project.scrollNote}
      className="flex min-w-0 flex-col project-entry"
    >
      <a href={link} target="_blank" rel="noopener noreferrer"
        className="project-thumbnail" aria-label={"Open " + title}>
      <Img
        src={img_src}
        width="1440"
        height="810"
        previewSizes="(min-width: 530px) 310px, calc(100vw - 30px)"
        alt={project.previewAlt ?? title + " preview"}
        className="project-preview w-full h-auto rounded-2xl aspect-video object-cover object-top"
      />
      </a>
      <div className="flex flex-1 flex-col gap-3 pt-3">
        <Heading className="project-title text-24 font-medium">{title}</Heading>
        {stack && (
          <p className="project-stack text-gray">{stack.join(" · ")}</p>
        )}
        {project.collegeProject && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-gray">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
              strokeLinecap="round" aria-hidden="true">
              <path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c4 4 8 4 12 0v-5m4-2v7" />
            </svg>
            College project
          </span>
        )}
        <p className="text-gray mb-2">{desc}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 text-sm font-medium">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Open live site for " + title}
              className="action compact primary"
            >
              Live site ↗
            </a>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Code for " + title + " on GitHub"}
              className="action compact"
            >
              Code ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

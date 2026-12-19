import { Img } from "@/components/elements";
import type { PROJECTS } from "@/constants/projects";

export default function ProjectCard({ project }: { project: (typeof PROJECTS)[number] }) {
  const { title, desc, link, github, contribution, img_src } = project;
  return (
    <article className="flex min-w-0 flex-col border border-gray">
      <Img src={img_src} width="1440" height="810" alt={title + " preview"}
        className="w-full h-auto aspect-video object-cover object-top" />
      <p className="border-y border-gray px-4 py-1 text-sm text-gray">{contribution}</p>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-24 font-medium">{title}</h3>
        <p className="text-gray mb-2">{desc}</p>
        <div className="mt-auto flex flex-wrap items-center gap-4 text-sm font-medium">
          {link !== "#" && (
            <a href={link} target="_blank" rel="noopener noreferrer" aria-label={title + " live demo"}
              className="border border-accent px-3 py-3 hover:underline">Live demo ↗</a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label={title + " on GitHub"}
              className="py-3 underline underline-offset-4">GitHub ↗</a>
          )}
        </div>
      </div>
    </article>
  );
}

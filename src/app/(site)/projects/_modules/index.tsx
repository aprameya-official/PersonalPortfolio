import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";
import SectionReveal from "../../_modules/SectionReveal";

export default function Content() {
  return (
    <section id="gallery" className="shell-page container pt-4 pb-16">
      <div className="shell-line mb-3" aria-hidden="true">
        <span>~/projects</span>
        <b>❯</b>
        <code>ls -la</code>
      </div>
      <h1 className="text-32 font-medium mb-4">
        <span className="text-accent">/</span>projects
      </h1>
      <p className="mb-8 max-w-[62ch] text-gray leading-7">
        Try my web apps, explore the Odia clinical NER study, or see how I
        built the original Hospital Management project in Java.
      </p>
      <div className="project-grid">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.title} project={project} heading="h2" />
        ))}
      </div>
      <SectionReveal id="gallery" />
    </section>
  );
}

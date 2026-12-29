import { useState } from "preact/hooks";
import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";

const Project = () => {
  const [query, search] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = PROJECTS.filter((entry) => {
    const text = [entry.title, entry.desc, ...(entry.stack ?? [])].join(" ").toLowerCase();
    return terms.every((word) => text.includes(word));
  });
  return (
    <section id="projects" className="scroll-mt-[6rem] relative">
      <div>
        <div className="flex items-center justify-between pb-4 gap-4">
          <div className="flex items-center max-w-[700px] w-full text-32 font-medium">
            <h2>
              <a href="/#projects">
                <span className="text-accent">#</span>projects
              </a>
            </h2>
            <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
          </div>
          <a
            className="section-link whitespace-nowrap"
            href="/projects"
          >
            All projects <span aria-hidden>→</span>
          </a>
        </div>

        <div className="project-search">
          <input type="search" placeholder="Find a project or technology" aria-label="Search projects and technologies"
            value={query} onInput={(event) => search(event.currentTarget.value)} />
          <span aria-live="polite">{matches.length} of {PROJECTS.length}</span>
        </div>
        {!matches.length && <p>No projects found. <button className="text-accent" onClick={() => search("")}>Clear search</button></p>}
        <div className="project-grid">
          {matches.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Project;

import { useState } from "react";
import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";
import SectionReveal from "../../_modules/SectionReveal";

export default function Content() {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = PROJECTS.filter((project) => {
    const searchable = [
      project.title,
      project.desc,
      project.collegeProject ? "college" : "",
      ...(project.stack ?? []),
    ].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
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
      <div className="gallery-intro">
        <p>Open a case study to explore how the feature works. Use fictional data for healthcare examples.</p>
        <a className="action compact primary" href="/Aprameya-Pattnaik.pdf" download>Download résumé ↓</a>
      </div>
      <div className="gallery-tools">
        <label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input type="search" aria-label="Search projects and technologies"
            placeholder="Search projects or technologies" value={query}
            onInput={(event) => setQuery(event.currentTarget.value)} />
        </label>
        {["React", "Python", "TypeScript", "College"].map((tag) => (
          <button type="button" key={tag} aria-pressed={query === tag}
            onClick={() => setQuery(query === tag ? "" : tag)}>{tag}</button>
        ))}
        <span role="status">{results.length} of {PROJECTS.length}</span>
      </div>
      {!results.length && (
        <div className="py-8">
          <p>No projects match this search.</p>
          <button className="section-link" onClick={() => setQuery("")}>Show all projects</button>
        </div>
      )}
      <div className="project-grid">
        {results.map((project) => (
          <ProjectCard key={project.title} project={project} heading="h2" />
        ))}
      </div>
      <SectionReveal id="gallery" />
    </section>
  );
}

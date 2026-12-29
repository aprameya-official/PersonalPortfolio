import { useEffect, useState } from "react";
import { galleryLink, gallerySelection } from "@/components/modules/projectLink";
import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";
import SectionReveal from "../../_modules/SectionReveal";

export default function Content() {
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(false);
  const [share,setShare]=useState("");
  const [copied,setCopied]=useState(false);
  useEffect(() => {
    function restore(){
      const selection=gallerySelection(location.hash);
      if(selection){
        setCompact(selection.compact);
        setQuery(selection.query);
      }else{
        try { setCompact(localStorage.getItem("portfolio.gallery") === "index"); } catch { /* In-memory view */ }
      }
    }
    function update(event:StorageEvent){
      if(event.key==="portfolio.gallery"&&!gallerySelection(location.hash))setCompact(event.newValue==="index");
    }
    restore();
    window.addEventListener("storage",update);
    window.addEventListener("hashchange",restore);
    return ()=>{
      window.removeEventListener("storage",update);
      window.removeEventListener("hashchange",restore);
    };
  }, []);
  useEffect(()=>{setShare("");setCopied(false)},[query,compact]);
  async function copyView(){
    const url=galleryLink(location.origin,query,compact);
    setShare(url);
    try{await navigator.clipboard.writeText(url);setCopied(true)}
    catch{setCopied(false)}
  }
  function changeView(index: boolean) {
    setCompact(index);
    try { localStorage.setItem("portfolio.gallery", index ? "index" : "cards"); } catch { /* In-memory view */ }
  }
  function openCard(title: string) {
    changeView(false);
    requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll<HTMLElement>("#gallery article[data-project]"))
        .find((el) => el.dataset.project === title);
      if (!card) return;
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: "start" });
    });
  }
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
          <input type="search" maxLength={120} aria-label="Search projects and technologies"
            placeholder="Search projects or technologies" value={query}
            onInput={(event) => setQuery(event.currentTarget.value)} />
        </label>
        {["React", "Python", "TypeScript", "College"].map((tag) => (
          <button type="button" key={tag} aria-pressed={query === tag}
            onClick={() => setQuery(query === tag ? "" : tag)}>{tag}</button>
        ))}
      </div>
      <div className="gallery-views">
        <span role="status">{results.length} of {PROJECTS.length} projects</span>
        <div role="group" aria-label="Project layout">
          <button aria-pressed={!compact} onClick={() => changeView(false)}>Cards</button>
          <button aria-pressed={compact} onClick={() => changeView(true)}>Index</button>
        </div>
      </div>
      {results.length>0&&<div className="project-share">
        <button onClick={copyView}>Copy view link</button>
        {share&&<span role="status">{copied?"Link copied":"Select and copy the link"}</span>}
        {share&&!copied&&<input aria-label="Project view link" readOnly value={share} onFocus={event=>event.currentTarget.select()}/>}
      </div>}
      {!results.length && (
        <div className="py-8">
          <p>No projects match this search.</p>
          <button className="section-link" onClick={() => setQuery("")}>Show all projects</button>
        </div>
      )}
      {compact && results.length > 0 && (
        <ul className="project-index">
          {results.map((project) => (
            <li key={project.title}>
              <button onClick={() => openCard(project.title)} aria-label={"View details for " + project.title}>
                <strong>{project.title}</strong>
                {project.stack && <span>{project.stack.slice(0, 3).join(" · ")}</span>}
              </button>
              <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={"Visit " + project.title}>Visit ↗</a>
            </li>
          ))}
        </ul>
      )}
      <div className="project-grid" hidden={compact}>
        {results.map((project) => (
          <ProjectCard key={project.title} project={project} heading="h2" />
        ))}
      </div>
      <SectionReveal id="gallery" />
    </section>
  );
}

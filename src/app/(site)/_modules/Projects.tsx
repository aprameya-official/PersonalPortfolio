import Link from "next/link";
import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";

export default function Projects({all=false}: {all?:boolean}) {
  return <section id="projects" className="band">
    <div className="sectionTitle">{all ? <h1>Projects</h1> : <><h2>Selected work</h2><Link href="/projects">All projects →</Link></>}</div>
    <div className="workGrid">{PROJECTS.slice(0,all ? PROJECTS.length : 4).map(project => <ProjectCard project={project} key={project.title}/>)}</div>
  </section>;
}

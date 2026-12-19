import { Img } from "@/components/elements";
import type { PROJECTS } from "@/constants/projects";

export default function ProjectCard({project}: {project: (typeof PROJECTS)[number]}) {
  const {title,desc,link,github,featured,img_src} = project;
  const preview = <Img src={img_src} width={featured?"1915":"1440"} height={featured?"907":"810"} alt={title+" preview"} />;
  return <article className={featured?"spotlight":"project"}>
    {link !== "#" ? <a href={link} className="preview">{preview}</a> : <div className="preview">{preview}</div>}
    <div className="details">
      {featured && <p className="eyebrow">Featured project</p>}
      <h3>{title}</h3>
      <p>{desc}</p>
      <div className="links">
        {link !== "#" && <a href={link} aria-label={title+" live demo"}>{featured?"Visit ZapCODE":"Live demo"} ↗</a>}
        {github && <a href={github} aria-label={title+" on GitHub"}>{featured?"GitHub showcase":"GitHub"} ↗</a>}
      </div>
    </div>
  </article>;
}

import ProjectCard from "@/components/modules/ProjectCard";
import { PROJECTS } from "@/constants/projects";
import Link from "next/link";

const Project = () => {
  return (
    <section id="projects" className="scroll-mt-[6rem] relative">
      <div>
        <div className="flex items-center justify-between pb-4 gap-4">
          <div className="flex items-center max-w-[700px] w-full text-32 font-medium">
            <h2>
              <Link href="/#projects" scroll>
                <span className="text-accent">#</span>projects
              </Link>
            </h2>
            <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
          </div>
          <Link
            className="section-link whitespace-nowrap"
            href="/projects"
            prefetch={false}
          >
            All projects <span aria-hidden>→</span>
          </Link>
        </div>

        <p className="text-gray mb-7 max-w-[62ch] leading-7">
          Four tools I built for everyday tasks, from prototyping an app to
          finding a bookmark you saved weeks ago.
        </p>
        <div className="project-grid">
          {PROJECTS.slice(0, 4).map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Project;

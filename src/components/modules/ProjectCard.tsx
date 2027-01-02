import { CSSProperties, useState } from "react";
import { walkthroughs } from "./walkthroughs";
import Img from "@/components/elements/Img";
import type { PROJECTS } from "@/constants/projects";

const studies: Record<string, [string, string, string]> = {
  "Logic Arena": [
    "Jumping between disconnected tutorials, judges, and simulators makes Computer Science feel overwhelming.",
    "Everything sits under four calm destinations with one sequential 6-stage roadmap linking lessons, visualizers, 150 runnable challenges, 6 CS labs, and guided builds.",
    "Open the workspace, expand Stage 03, launch the OS Lab, and step through Round Robin scheduling."
  ],
  "ATS Precision": [
    "A score alone leaves applicants guessing which line to change.",
    "The browser checks the résumé against the role and keeps the original beside the edited version. Applicants can save the job without leaving the report.",
    "Paste a résumé and a role, save the application and reload to check its stage."
  ],
  "TextCraftPro": [
    "A rewrite can erase a sentence that already sounded right.",
    "Individual edits can be accepted or undone. Named versions keep earlier drafts available, and library sync asks which copy to keep if two devices disagree.",
    "Accept one edit, undo it and restore a saved draft from Documents."
  ],
  "SmartBookmark": [
    "A saved article is easy to lose when you remember the topic but forget its title.",
    "Search combines tags, reading status and dates. The public sample lets visitors try the same browsing patterns without exposing a private library.",
    "Search for NASA in the sample, switch to list view and check Favorites."
  ],
  "Wardline HMS": [
    "An invoice can show the wrong balance when a partial payment is followed by a refund.",
    "The ledger records each payment and refund separately. The balance and net collections are calculated from the same entries.",
    "With fictional data, record ₹500 against an ₹800 bill and refund ₹50. The balance should be ₹350."
  ],
  "Odia Clinical NER": [
    "A correct label on the wrong characters still produces a bad annotation.",
    "The browser compares both span boundaries and labels against reviewed Odia examples. A batch can be checked locally and exported as JSON.",
    "Load a fictional note, inspect the highlighted entities and compare the exported offsets with the original text."
  ],
  "Personal Portfolio": [
    "A recruiter looking for a particular tool should be able to skip the visual tour.",
    "The project list supports technology search, and a keyboard menu provides direct navigation alongside the illustrated experience.",
    "Filter the projects by FastAPI, then open the command menu with Ctrl + K."
  ],
};

function Walkthrough({ title }: { title: string }) {
  const [step,select] = useState(0);
  const flow = walkthroughs[title];
  if (!flow) return null;
  return (
    <section className="study-flow" aria-label={title+" workflow"}>
      <ol>
        {flow.map(([label],i)=><li key={label}>
          <button type="button" aria-pressed={step===i} onClick={()=>select(i)}>
            {label}
          </button>
        </li>)}
      </ol>
      <div aria-live="polite">
        <strong>{flow[step][1]}</strong>
        <p key={step}>{flow[step][2]}</p>
      </div>
    </section>
  );
}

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

  const scrollDur = "scrollDuration" in project ? project.scrollDuration : undefined;

  return (
    <article
      data-project={title}
      tabIndex={-1}
      data-topic={title}
      data-guide={project.guide}
      data-scroll-note={project.scrollNote}
      className="flex min-w-0 flex-col project-entry"
    >
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        style={scrollDur ? ({ "--scroll-dur": `${scrollDur}s` } as CSSProperties) : undefined}
        className={scrollDur ? "project-thumbnail project-preview project-scroll-frame" : "project-thumbnail"}
        aria-label={"Open " + title}
      >
      <Img
        src={img_src}
        width="1440"
        height="810"
        previewSizes="(min-width: 530px) 310px, calc(100vw - 30px)"
        alt={project.previewAlt ?? title + " preview"}
        className={scrollDur ? "project-scroll-img" : "project-preview w-full h-auto rounded-2xl aspect-video object-cover object-top"}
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
        {studies[title] && (
          <details className="project-study">
            <summary>Inside {title}</summary>
            <dl>
              {studies[title].map((paragraph, index) => (
                <div key={index}>
                  <dt>{["The problem", "Design decision", "Try it"][index]}</dt>
                  <dd>{paragraph}</dd>
                </div>
              ))}
            </dl>
            <Walkthrough title={title}/>
          </details>
        )}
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

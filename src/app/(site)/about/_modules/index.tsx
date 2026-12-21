import FunFacts from "./FunFacts";
import AboutMe from "./AboutMe";
import SectionReveal from "../../_modules/SectionReveal";

const milestones = [
  [
    "Aug 2026 – Present",
    "Software Developer · Politikos · Full-time",
    "I develop AI agents for specific client requirements and implement RAG systems to improve day-to-day operations.",
  ],
  [
    "2021 – 2025",
    "B.Tech · Computer Science Engineering",
    "I graduated from Siksha ‘O’ Anusandhan University in Bhubaneswar, where I explored cloud infrastructure and cybersecurity alongside my degree.",
  ],
  [
    "Jul – Aug 2024",
    "Mastercard Cybersecurity Virtual Experience Program · Forage",
    "In this simulation, I reported phishing threats, identified gaps in security awareness and put training in place for the teams that needed it most.",
  ],
  [
    "2020 & 2021",
    "Hacktoberfest",
    "I completed Hacktoberfest twice, first while I was still at school in Bhadrak. It was my introduction to open-source development.",
  ],
];

export default function Content() {
  return (
    <div
      id="profile"
      className="shell-page container pt-4 pb-16 flex flex-col gap-24"
    >
      <AboutMe />
      <section id="my-journey" className="scroll-mt-28">
        <h2 className="text-32 font-medium">
          <span className="text-accent">#</span>experience
        </h2>
        <ol className="timeline">
          {milestones.map(([date, title, detail]) => (
            <li key={date}>
              <span className="code-label text-accent">{date}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section id="what-drives-me" className="scroll-mt-28">
        <h2 className="text-32 font-medium">
          <span className="text-accent">#</span>design-decisions
        </h2>
        <div className="design-notes">
          <article>
            <h3>Finding a page by memory</h3>
            <p>
              I often remember the site where I read an article long after I’ve
              forgotten its title. In SmartBookmark, a search for the domain
              works just as well as a search for the title.
            </p>
          </article>
          <article>
            <h3>Keeping the writer in control</h3>
            <p>
              A small edit can change the meaning of a sentence. In TextCraft
              Pro, I kept the original beside all three suggestions so writers
              can compare them before accepting a change.
            </p>
          </article>
        </div>
        <a href="/projects" className="action compact mt-6">
          Explore my projects →
        </a>
      </section>
      <div id="beyond-code">
        <FunFacts />
      </div>
      <SectionReveal id="profile" />
    </div>
  );
}

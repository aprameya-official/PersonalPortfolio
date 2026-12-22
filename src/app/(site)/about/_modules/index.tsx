import FunFacts from "./FunFacts";
import AboutMe from "./AboutMe";
import SectionReveal from "../../_modules/SectionReveal";
import Experience from "../../_modules/Experience";

export default function Content() {
  return (
    <div
      id="profile"
      className="shell-page container pt-4 pb-16 flex flex-col gap-24"
    >
      <AboutMe />
      <Experience extended />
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
              A small edit can change the meaning of a sentence. In TextCraftPro,
              I keep the original above the suggested rewrites so writers can
              compare them before choosing a revision.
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

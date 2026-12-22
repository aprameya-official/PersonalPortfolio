import AboutMe from "./AboutMe";
import Contacts, { type ContactCue } from "./Contacts";
import { memo, useState } from "react";
import Landing from "./Landing";
import Hacktoberfest from "./Hacktoberfest";
import Projects from "./Projects";
import Skills from "./Skills";
import FunFacts from "../about/_modules/FunFacts";

import Experience from "./Experience";
import Education from "./Education";

import SectionReveal from "./SectionReveal";

const Content = () => {
  const [contact, setContact] = useState<ContactCue>({ phase: "idle" });
  return (
    <div className="overflow-x-clip">
      <div className="container">
        <Landing contact={contact} />
        <Story onCue={setContact} />
      </div>
    </div>
  );
};

// The penguin responds to form input. Keep that state change from re-rendering
// the entire project, skills and credentials lists on each correction.
const Story = memo(function Story({
  onCue,
}: {
  onCue: (cue: ContactCue) => void;
}) {
  return (
    <div className="portfolio-story">
      <Projects />
      <SectionReveal id="projects" />
      <Hacktoberfest />
      <SectionReveal id="hacktoberfest" />
      <Experience />
      <SectionReveal id="experience" />
      <Skills />
      <SectionReveal id="skills" />
      <AboutMe />
      <SectionReveal id="about" />
      <FunFacts />
      <SectionReveal id="my-fun-facts" />
      <Education />
      <SectionReveal id="education" />
      <Contacts onCue={onCue} />
      <SectionReveal id="contacts" />
    </div>
  );
});

export default Content;

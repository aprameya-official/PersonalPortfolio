"use client";

import AboutMe from "./AboutMe";
import Contacts, { type ContactCue } from "./Contacts";
import { memo, Suspense, useState } from "react";
import Landing from "./Landing";
import Hacktoberfest from "./Hacktoberfest";
import Projects from "./Projects";
import Skills from "./Skills";
import FunFacts from "../about/_modules/FunFacts";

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
      <Suspense fallback={null}>
        <Projects />
        <SectionReveal id="projects" />
      </Suspense>
      <Suspense fallback={null}>
        <Hacktoberfest />
        <SectionReveal id="hacktoberfest" />
      </Suspense>
      <Suspense fallback={null}>
        <Skills />
        <SectionReveal id="skills" />
      </Suspense>
      <Suspense fallback={null}>
        <AboutMe />
        <SectionReveal id="about" />
      </Suspense>
      <Suspense fallback={null}>
        <FunFacts />
        <SectionReveal id="my-fun-facts" />
      </Suspense>
      <Suspense fallback={null}>
        <Education />
        <SectionReveal id="education" />
      </Suspense>
      <Suspense fallback={null}>
        <Contacts onCue={onCue} />
        <SectionReveal id="contacts" />
      </Suspense>
    </div>
  );
});

export default Content;

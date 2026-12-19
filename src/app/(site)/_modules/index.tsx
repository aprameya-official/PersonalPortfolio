"use client";
import AboutMe from "./AboutMe";
import Contacts, { type ContactCue } from "./Contacts";
import { useState } from "react";
import Landing from "./Landing";
import Hacktoberfest from "./Hacktoberfest";
import Projects from "./Projects";
import Skills from "./Skills";
import FunFacts from "../about/_modules/FunFacts";

import Education from "./Education";

const Content = () => {
  const [contact, setContact] = useState<ContactCue>({ phase: "idle" });
  return (
    <div className=" overflow-x-clip">
      <div className="container">
        <Landing contact={contact} />
        <div className="portfolio-story">
          <Projects />
          <Hacktoberfest />
          <Skills />
          <AboutMe />
          <FunFacts />
          <Education />
          <Contacts onCue={setContact} />
        </div>
      </div>
    </div>
  );
};

export default Content;

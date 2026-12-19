"use client";
import { MotionConfig } from "framer-motion";
import AboutMe from "./AboutMe";
import Contacts, { type ContactCue } from "./Contacts";
import { Suspense, useState, useEffect, useRef } from "react";
import Landing from "./Landing";
import Hacktoberfest from "./Hacktoberfest";
import Projects from "./Projects";
import Skills from "./Skills";
import FunFacts from "../about/_modules/FunFacts";

import Education from "./Education";

const Content = () => {
  const [contact, setContact] = useState<ContactCue>({ phase: "idle" });
  const story = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!story.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    story.current
      .querySelectorAll(
        ":scope > section, article, #skills dl > div, .credential",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip">
        <div className="container">
          <Landing contact={contact} />
          <div ref={story} className="portfolio-story">
            <Suspense fallback={null}>
              <Projects />
            </Suspense>
            <Suspense fallback={null}>
              <Hacktoberfest />
            </Suspense>
            <Suspense fallback={null}>
              <Skills />
            </Suspense>
            <Suspense fallback={null}>
              <AboutMe />
            </Suspense>
            <Suspense fallback={null}>
              <FunFacts />
            </Suspense>
            <Suspense fallback={null}>
              <Education />
            </Suspense>
            <Suspense fallback={null}>
              <Contacts onCue={setContact} />
            </Suspense>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};

export default Content;

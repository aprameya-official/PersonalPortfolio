"use client";
import AboutMe from "./AboutMe";
// import MyGoals from "./MyGoals";
import React from "react";
import { motion } from "framer-motion";
import { swivelVariants } from "@/utils/motion";

const MyJourney = () => (
  <motion.section
    initial="hidden"
    whileInView="show"
    viewport={{ once: false, amount: 0.3 }}
    id="my-journey"
    className="scroll-mt-[6rem]"
  >
    <div className="flex items-center max-w-[391px] w-full text-32 font-medium pb-8">
      <h1>
        <span className="text-accent">#</span>my-journey
      </h1>
      <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
    </div>
    <motion.div
      variants={swivelVariants}
      className="flex flex-col gap-6 text-gray"
    >
      <div className="space-y-4">
        <p>
          I started with HTML. I still remember opening a page in a browser and seeing something I’d written appear on screen.
        </p>
        <p>
          One of my first college projects was a hospital management system. A patient booking an appointment and a doctor checking a schedule needed different views of the same data. I used Spring Boot and MySQL to handle both.
        </p>
        <p>
          These days I work on search and AI agents at Politikos. I still spend a lot of time thinking about who needs to see what.
        </p>
      </div>
    </motion.div>
  </motion.section>
);

const BeyondCode = () => (
  <motion.section
    initial="hidden"
    whileInView="show"
    viewport={{ once: false, amount: 0.3 }}
    id="beyond-code"
    className="scroll-mt-[6rem]"
  >
    <div className="flex items-center max-w-[391px] w-full text-32 font-medium pb-8">
      <h1>
        <span className="text-accent">#</span>beyond-code
      </h1>
      <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
    </div>
    <motion.div
      variants={swivelVariants}
      className="flex flex-col gap-6 text-gray"
    >
      <div className="space-y-4">
        <p>
          I play cricket whenever I get the chance.
        </p>
        <p>
          I like long drives, especially in the mountains. Most days I have music on while I work.
        </p>
        <p>
          I’m an introvert, and I tend to do my best thinking late at night.
        </p>
      </div>
    </motion.div>
  </motion.section>
);

const WhatDrivesMe = () => (
  <motion.section
    initial="hidden"
    whileInView="show"
    viewport={{ once: false, amount: 0.3 }}
    id="what-drives-me"
    className="scroll-mt-[6rem]"
  >
    <div className="flex items-center max-w-[391px] w-full text-32 font-medium pb-8">
      <h1>
        <span className="text-accent">#</span>what-drives-me
      </h1>
      <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
    </div>
    <motion.div
      variants={swivelVariants}
      className="flex flex-col gap-6 text-gray"
    >
      <div className="space-y-4">
        <p>
          I like working on the small decisions that make a tool easier to use.
        </p>
        <p>
          In SmartBookmark, for example, I made it possible to search by either the page title or its address. Sometimes the only thing I remember about a link is the site it came from.
        </p>
        <p>
          In TextCraft Pro, I kept the original sentence next to the suggested edit so you can decide which version sounds more like you.
        </p>
      </div>
    </motion.div>
  </motion.section>
);

const Content = () => {
  return (
    <div className="overflow-x-hidden">
      <div className="container pt-4 pb-12 flex flex-col space-y-24">
        <AboutMe />
        <MyJourney />
        <BeyondCode />
        <WhatDrivesMe />
        {/* <Suspense>
          <MyGoals />
        </Suspense> */}
      </div>
    </div>
  );
};

export default Content;

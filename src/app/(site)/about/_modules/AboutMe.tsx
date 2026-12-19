import { Img } from "@/components/elements";
import BoxAccent from "@/components/modules/BoxAccent";
import { swivelVariants, zoomIn } from "@/utils/motion";
import { motion } from "framer-motion";
import Link from "next/link";

const AboutMe = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.2 }}
      className="relative"
    >
      <motion.div
        variants={zoomIn(0.2, 0.6)}
        className="absolute bottom-[12rem] left-[-17rem]"
      >
        <BoxAccent className="aspect-square w-[155px]" />
      </motion.div>

      <div className="flex items-center max-w-[516px] w-full text-32 font-medium">
        <h1>
          <Link href="/about" title="About" scroll>
            <span className="text-accent">/</span>about
          </Link>
        </h1>
        <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
      </div>

      <div className="scroll-mt-[6rem] flex flex-col-reverse gap-8 lg:flex-row items-center justify-between">
        <motion.div
          variants={swivelVariants}
          className="flex items-start flex-col space-y-4 lg:max-w-[515px] text-gray"
        >
          <p>I’m Aprameya, a software developer based in Hyderabad. At Politikos, I build AI agents that search through a team’s documents to answer questions.</p>
          <p>A big part of my job is making sure people only get answers from files they’re allowed to read. I handle that in Python and FastAPI and build the screens people use in TypeScript and Next.js.</p>
          <p>I also deploy the services and track how long each step takes. When an answer takes too long, I want to know whether the delay came from the search, the model or the page itself.</p>
          <p>I also contribute to open source. I completed Hacktoberfest in 2020 and 2021 with seven accepted pull requests.</p>
        </motion.div>

        <div>
          <div className="relative hidden lg:block">
            <Img
              src="/images/accent-grid-1.png"
              alt="accent grid"
              width="420"
              height="420"
              className="absolute inset-0 w-full h-full object-contain opacity-30 blur-sm z-0"
            />
            <Img
              src="/images/about-me.png"
              alt="Aprameya Pattnaik"
              width="420"
              height="630"
              className="p-0 lg:p-0 relative z-10"
            />
            <Img
              src="/images/accent-grid-2.png"
              alt="hacker"
              width="104"
              height="56"
              className="absolute top-1/2 -translate-y-1/2 right-0"
            />
            <Img
              src="/images/accent-grid-3.png"
              alt="hacker"
              width="80"
              height="103"
              className="absolute top-1/2 bottom-[5rem] right-[-9rem]"
            />
          </div>

          <div className="w-full h-[1px] bg-accent max-w-[271px] mx-auto"></div>
        </div>
      </div>
    </motion.section>
  );
};

export default AboutMe;

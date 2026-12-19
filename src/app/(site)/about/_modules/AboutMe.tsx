import Portrait from "../../_modules/Portrait";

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

      <div className="scroll-mt-[6rem] bio-layout">
        <motion.div
          variants={swivelVariants}
          className="flex items-start flex-col space-y-4 lg:max-w-[515px] text-gray"
        >
          <p>
            At Politikos, I build AI agents around the way each client’s team
            works. I work with clients to decide which steps to automate and
            what information the agent needs.
          </p>
          <p>
            I use retrieval-augmented generation (RAG) to find relevant
            information and give the model context before it answers.
          </p>
          <p>
            I build web apps and developer tools with Python and TypeScript. I’m
            especially interested in how to give AI agents useful guardrails and
            how to make their actions clear to the people using them.
          </p>
        </motion.div>

        <Portrait />
      </div>
    </motion.section>
  );
};

export default AboutMe;

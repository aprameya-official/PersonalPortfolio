import Portrait from "./Portrait";
import { BtnLink } from "@/components/elements";

import Link from "next/link";
import { motion } from "framer-motion";
import { fadeIn, swivelVariants } from "@/utils/motion";

const AboutMe = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.1 }}
      id="about"
      className=" scroll-mt-[6rem] relative"
    >
      <div className="flex items-center max-w-[516px] w-full text-32 font-medium">
        <h1>
          <Link href="/#about" title="About" scroll>
            <span className="text-accent">#</span>about
          </Link>
        </h1>
        <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
      </div>

      <div className="bio-layout">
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

          <motion.div
            variants={fadeIn("up", "tween", 0.2, 0.5)}
            className="flex"
          >
            <BtnLink href="/about" title="More about me →" />
          </motion.div>
        </motion.div>

        <Portrait />
      </div>
    </motion.section>
  );
};

export default AboutMe;

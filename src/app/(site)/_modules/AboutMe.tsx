import { BtnLink, Img } from "@/components/elements";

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

      <div className="flex flex-col-reverse gap-8 lg:flex-row items-center justify-between">
        <motion.div
          variants={swivelVariants}
          className="flex items-start flex-col space-y-4 lg:max-w-[515px] text-gray"
        >
          <p>
            I’m a Software Developer at Politikos in Hyderabad. I work with
            clients to understand how their teams operate, then build AI agents
            around those workflows.
          </p>
          <p>
            I also build retrieval-augmented generation (RAG) systems. They look
            up relevant information before a language model writes a response.
          </p>

          <motion.div
            variants={fadeIn("up", "tween", 0.2, 0.5)}
            className="flex"
          >
            <BtnLink href="/about" title="More about me →" />
          </motion.div>
        </motion.div>

        <div>
          <div className="relative hidden lg:block">
            <Img
              src="/images/about-me.png"
              alt="Aprameya Pattnaik"
              width="339"
              height="507"
              className="p-12 pb-0 lg:p-0"
            />
          </div>

          <div className="w-full h-[1px] bg-accent max-w-[271px] mx-auto"></div>
        </div>
      </div>
    </motion.section>
  );
};

export default AboutMe;

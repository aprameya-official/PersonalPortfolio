"use client";
import ProjectCard from "@/components/modules/ProjectCard";
import { Img } from "@/components/elements";
import BoxAccent from "@/components/modules/BoxAccent";
import { PROJECTS } from "@/constants/projects";
import { zoomIn } from "@/utils/motion";
import { motion } from "framer-motion";
import Link from "next/link";

const Content = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: false }}
      className="overflow-x-hidden"
    >
      <div className="container pt-4 pb-12 relative">
        <motion.div
          variants={zoomIn(0.2, 0.6)}
          className="absolute top-1/4 right-[-14rem]"
        >
          <BoxAccent className="w-[155px] aspect-square" />
        </motion.div>
        <motion.div
          variants={zoomIn(0.2, 0.6)}
          className=" absolute top-4 left-[-14rem]"
        >
          <Img
            src="/images/accent-grid-1.png"
            alt="grid"
            width="84"
            height="84"
          />
        </motion.div>
        <motion.div
          variants={zoomIn(0.2, 0.6)}
          className="absolute  top-1/2 left-[-14rem]"
        >
          <Img
            src="/images/accent-grid-3.png"
            alt="grid"
            width="80"
            height="103"
          />
        </motion.div>
        <motion.div
          variants={zoomIn(0.2, 0.6)}
          className=" absolute  bottom-1/4 right-[-14rem]"
        >
          <Img
            src="/images/accent-grid-3.png"
            alt="grid"
            width="80"
            height="103"
          />
        </motion.div>

        <div className="flex items-center max-w-[516px] w-full text-32 font-medium mb-12">
          <h1>
            <Link href="/projects" title="About" scroll>
              <span className="text-accent">/</span>projects
            </Link>
          </h1>
          <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default Content;

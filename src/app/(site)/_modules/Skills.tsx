"use client";
import Link from "next/link";
import TagSphere from "./CubeWithTexts";
import { motion } from "framer-motion";
import { fadeIn, zoomIn } from "@/utils/motion";

const toolkit = [
  ["Models and APIs", "OpenAI, Anthropic Claude, Google Gemini, OpenRouter, Vercel AI Gateway"],
  ["Agents and search", "Tool calling, MCP, AG-UI, embeddings, vector search, Firecrawl, model evaluations"],
  ["Data and storage", "Prisma, pgvector, PGlite, Upstash Redis, Cloudflare R2, AWS SDK for S3"],
  ["Background jobs and APIs", "Inngest, webhooks, GraphQL, server-sent events, Zod"],
  ["Sign-in and security", "Better Auth, OAuth, passkeys, Supabase Auth, Arcjet, Cloudflare Turnstile"],
  ["Code editors and sandboxes", "CodeMirror, Sandpack, xterm.js, E2B, Babel parser, Sucrase"],
  ["UI components", "Radix UI, Base UI, React Hook Form, React Router, TanStack Virtual, Lucide, Hugeicons"],
  ["Graphics and motion", "Three.js, OGL, GSAP, Lottie, Lenis, D3.js, Recharts, Sharp"],
  ["Build and release", "Docker, Docker Compose, GitHub Actions, Vite, esbuild, PostCSS, ESLint"],
  ["Testing", "Vitest, Playwright, Puppeteer, axe-core, cross-browser and accessibility testing"],
  ["Payments and messaging", "Stripe, Razorpay, Resend, Nodemailer, Twilio Verify"],
  ["Service integrations", "GitHub API, GitLab API, Vercel API, Figma, Linear, Sentry"],
];

const Skills = () => {
  return (
    <motion.section
      id="skills"
      className="scroll-mt-[6rem]"
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.08 }}
    >
      <motion.div
        variants={fadeIn("down", "spring", 0.2, 0.4)}
        className="flex items-center max-w-[391px] w-full text-32 font-medium pb-8"
      >
        <h1>
          <Link href="/#skills" scroll>
            <span className="text-accent">#</span>skills
          </Link>
        </h1>
        <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
      </motion.div>

      <motion.div
        variants={zoomIn(0.2, 0.6)}
        className="flex flex-col-reverse lg:flex-row items-center"
      >
        <TagSphere className="lg:col-start-2 aspect-square z-10 hidden md:block" />

        <motion.div
          variants={fadeIn("up", "spring", 0.2, 0.4)}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start self-start flex-1 w-full"
        >
          <div className="border border-gray">
            <div className="border-b border-gray px-2">Languages</div>
            <div className="px-2 text-gray">
              <p>JavaScript (ES6+), TypeScript, HTML5, CSS3, Python, Java</p>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <div className="border border-gray">
              <div className="border-b border-gray px-2">AI &amp; retrieval</div>
              <div className="px-2 text-gray">AI agents, retrieval-augmented generation (RAG)</div>
            </div>
            <div className="border border-gray">
              <div className="border-b border-gray px-2">Front-End</div>
              <div className="px-2 text-gray">
                <p>React, Next.js, Tailwind CSS, Framer Motion</p>
              </div>
            </div>

            <div className="border border-gray">
              <div className="border-b border-gray px-2">Back-End</div>
              <div className="px-2 text-gray">
                <p>Node.js, FastAPI, Spring Boot, Spring Security, REST APIs</p>
              </div>
            </div>
            <div className="border border-gray">
              <div className="border-b border-gray px-2">Cloud &amp; deployment</div>
              <div className="px-2 text-gray">
                <p>Vercel, Cloudflare, AWS EC2, Google Cloud, Linux</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <div className="border border-gray">
              <div className="border-b border-gray px-2">Databases</div>
              <div className="px-2 text-gray">
                <p>PostgreSQL, Supabase, MySQL</p>
              </div>
            </div>

            <div className="border border-gray">
              <div className="border-b border-gray px-2">Tools</div>
              <div className="px-2 text-gray">
                <p>Git, GitHub, GitLab, VS Code, Figma, MySQL Workbench</p>
              </div>
            </div>
           
            <div className="border border-gray">
              <div className="border-b border-gray px-2">Certifications</div>
              <div className="px-2 text-gray">
                <p>Google Cybersecurity Professional, AWS Cloud Knowledge Badge, Python and SQL, Full Stack Web Development</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="mt-10">
        <h2 className="text-24 font-medium mb-3">Tools I use</h2>
        <p className="text-gray mb-6 max-w-3xl">
          I use CodeMirror for editing code in the browser, E2B to run it in a sandbox
          and Playwright to check what happens when someone uses the app.
        </p>
        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-5">
          {toolkit.map(([label, items]) => (
            <div key={label} className="border-t border-gray/40 pt-3 min-w-0">
              <dt className="font-medium">{label}</dt>
              <dd className="mt-1 text-gray leading-7 break-words">{items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </motion.section>
  );
};

export default Skills;

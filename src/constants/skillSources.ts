import { PROJECTS } from "./projects";
import type { stack } from "./skills";

type Skill = (typeof stack)[number][1][number][0];
type Source = {
  href: string;
  label: "Code" | "Commit" | "Showcase" | "Live app";
};

const github = "https://github.com/aprameya-official";
// Pin line numbers to the revision that was reviewed.
function at(repo: string, revision: string) {
  return (file: string, start: number, end: number): Source => ({
    href: `${github}/${repo}/blob/${revision}/${file}#L${start}-L${end}`,
    label: "Code",
  });
}
const live = (title: string): Source => {
  const project = PROJECTS.find(item => item.title === title);
  if (!project) throw new Error("Missing project link for " + title);
  return { href: project.link, label: "Live app" };
};
const ats = live("ATS Precision");
const bookmarks = live("SmartBookmark");
const wardline = live("Wardline HMS");
const textCraft = live("TextCraftPro");
const odia = at("Odia-Clinical-NER", "d6720e41861ffb0ae01f7d95e4a6c3f2707942fb");
const portfolio = at(
  "PersonalPortfolio",
  "23a1dba2aafc76e4e098de969573bdcf80aafc3c",
);
// ZapCODE source is private. Never send visitors to an inaccessible blob.
const showcase: Source = {
  href: github + "/ZapCODE-Showcase",
  label: "Showcase",
};

export const skillSources: Record<Skill, Source> = {
  "AI agents": showcase,
  RAG: showcase,
  "Vector search": showcase,
  "Sequence tagging": odia("src/tagger.mjs", 73, 100),
  Gemini: showcase,
  MCP: showcase,
  OpenAI: showcase,
  Claude: showcase,
  Python: ats,
  TypeScript: bookmarks,
  JavaScript: textCraft,
  Java: at("Java-DSA-Leetcode", "40951a3cd23306a02ecd2f0006ee142cd8d41935")(
    "217-contains-duplicate/contains-duplicate.java",
    2,
    11,
  ),
  SQL: bookmarks,
  "C++": at("CPP", "80616a7c9c69411ca43b3eaa6e018a48b410459a")(
    "HOMEWORK/WEEK-3-DONE/day17/day17-q6.cpp",
    10,
    23,
  ),
  React: textCraft,
  "Next.js": bookmarks,
  "Tailwind CSS": bookmarks,
  HTML5: wardline,
  "Three.js": at(
    "PersonalPortfolio",
    "67f7ca26b674704fc2b9b1d62b6164ee5d93ae98",
  )("src/app/(site)/_modules/penguinTouch.ts", 12, 34),
  Thymeleaf: wardline,
  FastAPI: ats,
  "Node.js": ats,
  "Spring Boot": wardline,
  "REST APIs": textCraft,
  SQLite: odia("server/domain.mjs", 37, 61),
  "Vercel Blob": live("Odia Clinical NER"),
  PostgreSQL: bookmarks,
  Supabase: bookmarks,
  localStorage: bookmarks,
  MySQL: wardline,
  Prisma: showcase,
  "Spring Data JPA": wardline,
  "Google Cloud": bookmarks,
  Docker: showcase,
  "Cloudflare R2": showcase,
  Vercel: ats,
  "Vercel AI Gateway": ats,
  Git: {
    href:
      github +
      "/PersonalPortfolio/commit/93b97524cf2d8aebbf57b6476e275c38845fa535",
    label: "Commit",
  },
  "GitHub Actions": showcase,
  GitHub: portfolio("src/components/modules/ProjectCard.tsx", 43, 46),
  Playwright: showcase,
  "API testing": ats,
  OAuth: bookmarks,
  "Spring Security": wardline,
  "Cloud security": bookmarks,
  "Security monitoring": showcase,
};

import type { stack } from "./skills";

type Skill = (typeof stack)[number][1][number][0];
type Source = {
  href: string;
  label: "Code" | "Commit" | "Showcase";
};

const github = "https://github.com/aprameya-official";
// Pin line numbers to the revision that was reviewed.
function at(repo: string, revision: string) {
  return (file: string, start: number, end: number): Source => ({
    href: `${github}/${repo}/blob/${revision}/${file}#L${start}-L${end}`,
    label: "Code",
  });
}
const ats = at("ATS-Precision", "84224cbd5d1816d6827c73d5570eeb76ef901871");
const bookmarks = at(
  "SmartBookmarkApp",
  "5594242ffaa56c5d1859c77a262e9952695b3a21",
);
const hospital = at(
  "HospitalManagement",
  "b754d8fba6a08a615c001955a3ad79b30c6558c9",
);
const textCraft = at(
  "TextCraftPro",
  "4aab8455e9fc66cc160d7530612d5818579ac837",
);
const portfolio = at(
  "PersonalPortfolio",
  "23a1dba2aafc76e4e098de969573bdcf80aafc3c",
);
const java = "src/main/java/com/example/HospitalManagement/";
const form = "src/main/resources/templates/add-appointment.html";
const schema = "supabase-setup.sql";
const editor = "frontend/src/pages/Editor.jsx";
// ZapCODE source is private. Never send visitors to an inaccessible blob.
const showcase: Source = {
  href: github + "/ZapCODE-Showcase",
  label: "Showcase",
};

export const skillSources: Record<Skill, Source> = {
  "AI agents": showcase,
  RAG: showcase,
  "Vector search": showcase,
  Gemini: showcase,
  MCP: showcase,
  OpenAI: showcase,
  Claude: showcase,
  Python: ats("backend/server.py", 81, 101),
  TypeScript: bookmarks("src/lib/types.ts", 1, 7),
  JavaScript: textCraft(editor, 368, 373),
  Java: at("Java-DSA-Leetcode", "40951a3cd23306a02ecd2f0006ee142cd8d41935")(
    "217-contains-duplicate/contains-duplicate.java",
    2,
    11,
  ),
  SQL: bookmarks(schema, 29, 31),
  "C++": at("CPP", "80616a7c9c69411ca43b3eaa6e018a48b410459a")(
    "HOMEWORK/WEEK-3-DONE/day17/day17-q6.cpp",
    10,
    23,
  ),
  React: textCraft(editor, 629, 646),
  "Next.js": bookmarks("src/app/page.tsx", 5, 19),
  "Tailwind CSS": bookmarks("src/components/BookmarkForm.tsx", 61, 80),
  HTML5: hospital(form, 171, 174),
  "Three.js": at(
    "PersonalPortfolio",
    "67f7ca26b674704fc2b9b1d62b6164ee5d93ae98",
  )("src/app/(site)/_modules/penguinTouch.ts", 12, 34),
  Thymeleaf: hospital(form, 175, 185),
  FastAPI: ats("backend/server.py", 254, 333),
  "Node.js": ats("frontend/plugins/visual-edits/dev-server-setup.js", 464, 470),
  "Spring Boot": hospital(
    java + "controller/AppointmentController.java",
    65,
    71,
  ),
  "REST APIs": textCraft("backend/server.py", 1348, 1360),
  PostgreSQL: bookmarks(schema, 5, 11),
  Supabase: bookmarks("src/components/BookmarkList.tsx", 19, 42),
  localStorage: bookmarks("src/components/LocalLibrary.tsx", 44, 51),
  MySQL: hospital("pom.xml", 44, 48),
  Prisma: showcase,
  "Spring Data JPA": hospital(
    java + "repository/AppointmentRepository.java",
    3,
    7,
  ),
  "Google Cloud": bookmarks("src/app/login/page.tsx", 25, 32),
  Docker: showcase,
  "Cloudflare R2": showcase,
  Vercel: ats("vercel.json", 12, 25),
  "Vercel AI Gateway": ats("backend/gateway.py", 24, 38),
  Git: {
    href:
      github +
      "/PersonalPortfolio/commit/93b97524cf2d8aebbf57b6476e275c38845fa535",
    label: "Commit",
  },
  "GitHub Actions": showcase,
  GitHub: portfolio("src/components/modules/ProjectCard.tsx", 43, 46),
  Playwright: showcase,
  "API testing": ats("backend_test.py", 70, 75),
  OAuth: bookmarks("src/app/auth/callback/route.ts", 4, 15),
  "Spring Security": hospital(java + "config/SecurityConfig.java", 38, 48),
  "Cloud security": bookmarks(schema, 13, 24),
  "Security monitoring": showcase,
};

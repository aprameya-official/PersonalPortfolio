import type { stack } from "./skills";

type Skill = (typeof stack)[number][1][number][0];
type Source = {
  href: string;
  label: "Code" | "Commit" | "Showcase" | "Setup";
};

const github = "https://github.com/aprameya-official";
// Pin line numbers to the revision that was reviewed.
function at(repo: string, revision: string) {
  return (file: string, start: number, end: number): Source => ({
    href: `${github}/${repo}/blob/${revision}/${file}#L${start}-L${end}`,
    label: "Code",
  });
}
const ats = at("ATS-Precision", "85dea2c2661975bb3b3c1f01f21eabf1aef7b89a");
const bookmarks = at("SmartBookmarkApp", "1d27063679d5c99d88ca4ce1ef4abbb4e5cdd7d3");
const odia = at("Odia-Clinical-NER", "d6720e41861ffb0ae01f7d95e4a6c3f2707942fb");
const wardline = at("HospitalManagement", "4b82c2a30852e4fe01d6388f0b1d94492270160c");
// Preserve the original references for the earlier account-based implementation.
const legacyBookmarks = at(
  "SmartBookmarkApp",
  "5594242ffaa56c5d1859c77a262e9952695b3a21",
);
const hospital = at(
  "HospitalManagement",
  "8e5635bd2e0b17cbe7eede552d111c677740f1b1",
);
const textCraft = at(
  "TextCraftPro",
  "74285fc72f3f7dfccde00fefc13fb3c5f9d5507d",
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
  "Sequence tagging": odia("src/tagger.mjs", 73, 100),
  Gemini: showcase,
  MCP: showcase,
  OpenAI: showcase,
  Claude: showcase,
  Python: ats("backend/scan_reader.py", 134, 154),
  TypeScript: bookmarks("src/lib/bookmarks.ts", 1, 10),
  JavaScript: textCraft(editor, 149, 163),
  Java: at("Java-DSA-Leetcode", "40951a3cd23306a02ecd2f0006ee142cd8d41935")(
    "217-contains-duplicate/contains-duplicate.java",
    2,
    11,
  ),
  SQL: bookmarks("server/domain.mjs", 2, 8),
  "C++": at("CPP", "80616a7c9c69411ca43b3eaa6e018a48b410459a")(
    "HOMEWORK/WEEK-3-DONE/day17/day17-q6.cpp",
    10,
    23,
  ),
  React: textCraft(editor, 327, 350),
  "Next.js": bookmarks("src/app/page.tsx", 1, 5),
  "Tailwind CSS": bookmarks("src/components/LocalLibrary.tsx", 182, 186),
  HTML5: hospital(form, 171, 174),
  "Three.js": at(
    "PersonalPortfolio",
    "67f7ca26b674704fc2b9b1d62b6164ee5d93ae98",
  )("src/app/(site)/_modules/penguinTouch.ts", 12, 34),
  Thymeleaf: hospital(form, 175, 185),
  FastAPI: ats("backend/server.py", 263, 275),
  "Node.js": ats("frontend/plugins/visual-edits/dev-server-setup.js", 462, 470),
  "Spring Boot": hospital(
    java + "controller/AppointmentController.java",
    65,
    71,
  ),
  "REST APIs": textCraft(editor, 300, 318),
  SQLite: odia("server/domain.mjs", 37, 61),
  "Vercel Blob": wardline("wardline/server/workspace.mjs", 111, 122),
  PostgreSQL: legacyBookmarks(schema, 5, 11),
  Supabase: legacyBookmarks("src/components/BookmarkList.tsx", 19, 42),
  localStorage: bookmarks("src/components/LocalLibrary.tsx", 16, 20),
  MySQL: hospital("pom.xml", 44, 48),
  Prisma: showcase,
  "Spring Data JPA": hospital(java + "service/AppointmentService.java", 25, 32),
  "Google Cloud": { ...legacyBookmarks("README.md", 54, 64), label: "Setup" },
  Docker: showcase,
  "Cloudflare R2": showcase,
  Vercel: ats("vercel.json", 12, 25),
  "Vercel AI Gateway": ats("backend/gateway.py", 49, 65),
  Git: {
    href:
      github +
      "/PersonalPortfolio/commit/93b97524cf2d8aebbf57b6476e275c38845fa535",
    label: "Commit",
  },
  "GitHub Actions": showcase,
  GitHub: portfolio("src/components/modules/ProjectCard.tsx", 43, 46),
  Playwright: showcase,
  "API testing": ats("tests/test_files.py", 89, 96),
  OAuth: legacyBookmarks("src/app/auth/callback/route.ts", 4, 15),
  "Spring Security": hospital(java + "config/SecurityConfig.java", 38, 48),
  "Cloud security": bookmarks("server/workspace.mjs", 55, 81),
  "Security monitoring": showcase,
};

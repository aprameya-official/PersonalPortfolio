// Keep each bubble tied to a specific project and one observable use.
export const stack = [
  [
    "AI & retrieval",
    [
      [
        "AI agents",
        "@agent",
        "In ZapCODE, ask for a reading list, then ask the agent to add filters.",
      ],
      [
        "RAG",
        "@book",
        "ZapCODE retrieves related UI examples to guide the next build.",
      ],
      [
        "Vector search",
        "@search",
        "ZapCODE matches a design brief to similar layouts by meaning.",
      ],
      [
        "Gemini",
        "google-gemini-icon",
        "I use Gemini embeddings to match design prompts in ZapCODE.",
      ],
      [
        "MCP",
        "model-context-protocol-icon",
        "ZapCODE asks connected MCP servers which tools they offer.",
      ],
      [
        "OpenAI",
        "openai-icon",
        "In ZapCODE’s model menu, I group GPT options under OpenAI.",
      ],
      [
        "Claude",
        "claude-icon",
        "ZapCODE’s model picker groups Claude models under Anthropic.",
      ],
    ],
  ],
  [
    "Languages",
    [
      [
        "Python",
        "python",
        "ATS Precision reads PDF pages and DOCX paragraphs for review.",
      ],
      [
        "TypeScript",
        "typescript-icon",
        "I typed SmartBookmark’s URL, title, owner and creation date.",
      ],
      [
        "JavaScript",
        "javascript",
        "TextCraft Pro prepends new analyses and keeps the latest 50.",
      ],
      [
        "Java",
        "java",
        "My LeetCode 217 solution checks a HashSet for duplicate numbers.",
      ],
      [
        "SQL",
        "@database",
        "SmartBookmark indexes the owner ID and creation time separately.",
      ],
      [
        "C++",
        "c-plusplus",
        "In CPP, I reverse an integer to check if it’s a palindrome.",
      ],
    ],
  ],
  [
    "Frontend",
    [
      [
        "React",
        "react",
        "In TextCraft Pro, I update the draft with the selected rewrite.",
      ],
      [
        "Next.js",
        "nextjs-icon",
        "SmartBookmark opens a local demo when Supabase isn’t configured.",
      ],
      [
        "Tailwind CSS",
        "tailwindcss-icon",
        "SmartBookmark’s form switches from a column to a row on tablets.",
      ],
      [
        "HTML5",
        "html-5",
        "Hospital Management uses a native date and time picker for visits.",
      ],
      [
        "Three.js",
        "threejs",
        "A ray from your tap tells me which part of my 3D body you hit!",
      ],
      [
        "Thymeleaf",
        "thymeleaf-icon",
        "I turn Hospital Management’s doctor records into dropdown options.",
      ],
    ],
  ],
  [
    "Backend",
    [
      [
        "FastAPI",
        "fastapi-icon",
        "ATS Precision’s upload route picks a parser for PDF or DOCX.",
      ],
      [
        "Node.js",
        "nodejs-icon",
        "ATS Precision’s dev tool copies the original file before edits.",
      ],
      [
        "Spring Boot",
        "spring-boot",
        "Hospital Management sends booking form data to a Java service.",
      ],
      [
        "REST APIs",
        "@api",
        "TextCraft Pro requests three rewrites for the sentence you pick.",
      ],
    ],
  ],
  [
    "Data",
    [
      [
        "PostgreSQL",
        "postgresql",
        "A foreign key deletes saved links with a SmartBookmark account.",
      ],
      [
        "Supabase",
        "supabase-icon",
        "SmartBookmark listens for new links and skips duplicate IDs.",
      ],
      [
        "localStorage",
        "@database",
        "The SmartBookmark demo saves your links locally as JSON.",
      ],
      [
        "MySQL",
        "mysql-icon",
        "I added the MySQL JDBC driver to Hospital Management with Maven.",
      ],
      [
        "Prisma",
        "prisma",
        "I use Prisma SQL to rank similar UI examples in ZapCODE.",
      ],
      [
        "Spring Data JPA",
        "spring-data",
        "I save the doctor, patient and visit time in Hospital Management.",
      ],
    ],
  ],
  [
    "Cloud & delivery",
    [
      [
        "Google Cloud",
        "google-cloud",
        "I registered SmartBookmark’s Google sign-in redirect in Cloud Console.",
      ],
      [
        "Docker",
        "docker-icon",
        "I separate ZapCODE’s build and runtime stages in Docker.",
      ],
      [
        "Cloudflare R2",
        "cloudflare-icon",
        "ZapCODE stores uploaded images in an R2 bucket.",
      ],
      [
        "Vercel",
        "vercel-icon",
        "ATS Precision routes /api to Python and page requests to React.",
      ],
      [
        "Vercel AI Gateway",
        "vercel-icon",
        "ATS Precision checks Nemotron’s price before requesting a review.",
      ],
    ],
  ],
  [
    "Dev tools & testing",
    [
      [
        "Git",
        "git-icon",
        "I bundled this portfolio’s theme and icon fixes in one commit.",
      ],
      [
        "GitHub Actions",
        "github-actions",
        "ZapCODE’s workflow runs tests before building the Next.js app.",
      ],
      [
        "GitHub",
        "github-icon",
        "Project cards show a source link only when I have a public repo.",
      ],
      [
        "Playwright",
        "playwright",
        "I use Chromium to check hover states in ZapCODE previews.",
      ],
      [
        "API testing",
        "@test",
        "I test that ATS Precision rejects a .txt résumé with HTTP 400.",
      ],
    ],
  ],
  [
    "Security",
    [
      [
        "OAuth",
        "oauth",
        "I exchange SmartBookmark’s sign-in code for a Supabase session.",
      ],
      [
        "Spring Security",
        "spring-security",
        "Hospital Management keeps login and registration public.",
      ],
      [
        "Cloud security",
        "@shield",
        "SmartBookmark checks ownership before letting you delete a link.",
      ],
      [
        "Security monitoring",
        "@monitor",
        "I record MCP tool calls in ZapCODE for later review.",
      ],
    ],
  ],
] as const;

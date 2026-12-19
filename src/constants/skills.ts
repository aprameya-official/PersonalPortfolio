// Keep each bubble tied to a specific project and one observable use.
export const stack = [
  [
    "AI & retrieval",
    [
      [
        "AI agents",
        "@agent",
        "Ask ZapCODE for a reading list. Its agent writes the app.",
      ],
      [
        "RAG",
        "@book",
        "ZapCODE pulls in component examples before writing new code.",
      ],
      [
        "Vector search",
        "@search",
        "ZapCODE ranks design patterns by how closely they fit your prompt.",
      ],
      [
        "Gemini",
        "google-gemini-icon",
        "In ZapCODE, I use Gemini to turn design requests into vectors.",
      ],
      [
        "MCP",
        "model-context-protocol-icon",
        "I use MCP to let ZapCODE discover tools it can call on GitHub.",
      ],
      [
        "OpenAI",
        "openai-icon",
        "I flag GPT models in ZapCODE’s picker with the OpenAI logo.",
      ],
      [
        "Claude",
        "claude-icon",
        "Pick Claude in ZapCODE and I send that choice with your prompt.",
      ],
    ],
  ],
  [
    "Languages",
    [
      [
        "Python",
        "python",
        "I pull résumé text from PDFs and Word files in ATS Precision.",
      ],
      [
        "TypeScript",
        "typescript-icon",
        "I define what every SmartBookmark link needs, from URL to owner.",
      ],
      [
        "JavaScript",
        "javascript",
        "I keep the last 50 analyses in TextCraft Pro’s history.",
      ],
      [
        "Java",
        "java",
        "In LeetCode 217, I use a HashSet to spot the first repeat.",
      ],
      [
        "SQL",
        "@database",
        "I indexed SmartBookmark links by owner and by date.",
      ],
      [
        "C++",
        "c-plusplus",
        "In my CPP exercises, I reverse digits to test for palindromes.",
      ],
    ],
  ],
  [
    "Frontend",
    [
      [
        "React",
        "react",
        "In TextCraft Pro, I swap in a rewrite for just the line you pick.",
      ],
      [
        "Next.js",
        "nextjs-icon",
        "I route SmartBookmark visitors to sign-in, their links or a demo.",
      ],
      [
        "Tailwind CSS",
        "tailwindcss-icon",
        "On phones, I stack SmartBookmark’s title and URL fields.",
      ],
      [
        "HTML5",
        "html-5",
        "I added a date and time picker to Hospital Management’s booking form.",
      ],
      [
        "Three.js",
        "threejs",
        "On this site, a 3D ray tells me if you tapped my head or belly!",
      ],
      [
        "Thymeleaf",
        "thymeleaf-icon",
        "I fill Hospital Management’s doctor menu from the server’s list.",
      ],
    ],
  ],
  [
    "Backend",
    [
      [
        "FastAPI",
        "fastapi-icon",
        "I built ATS Precision’s upload, analysis and download routes.",
      ],
      [
        "Node.js",
        "nodejs-icon",
        "ATS Precision’s dev tool backs up files before writing edits.",
      ],
      [
        "Spring Boot",
        "spring-boot",
        "I handle new bookings in Hospital Management’s controller.",
      ],
      [
        "REST APIs",
        "@api",
        "TextCraft Pro sends one line at a time to /rewrite-sentence.",
      ],
    ],
  ],
  [
    "Data",
    [
      [
        "PostgreSQL",
        "postgresql",
        "Delete a SmartBookmark account and its saved links go too.",
      ],
      [
        "Supabase",
        "supabase-icon",
        "Save a SmartBookmark link and it pops up in your other tabs.",
      ],
      [
        "localStorage",
        "@database",
        "I keep SmartBookmark demo links in your browser. No login!",
      ],
      [
        "MySQL",
        "mysql-icon",
        "I store Hospital Management’s patients and appointments here.",
      ],
      [
        "Prisma",
        "prisma",
        "I query ZapCODE’s library of examples with Prisma.",
      ],
      [
        "Spring Data JPA",
        "spring-data",
        "I save each Hospital Management booking via AppointmentRepository.",
      ],
    ],
  ],
  [
    "Cloud & delivery",
    [
      [
        "Google Cloud",
        "google-cloud",
        "I send Google sign-ins back to SmartBookmark’s auth callback.",
      ],
      [
        "Docker",
        "docker-icon",
        "I package ZapCODE’s standalone build in a separate runtime image.",
      ],
      [
        "Cloudflare R2",
        "cloudflare-icon",
        "I save images uploaded in ZapCODE to a Cloudflare R2 bucket.",
      ],
      [
        "Vercel",
        "vercel-icon",
        "I route ATS Precision’s /api calls to Python and pages to React.",
      ],
      [
        "Vercel AI Gateway",
        "vercel-icon",
        "I send résumés to Nemotron for review in ATS Precision.",
      ],
    ],
  ],
  [
    "Dev tools & testing",
    [
      [
        "Git",
        "git-icon",
        "I grouped this portfolio’s theme fixes into one Git commit.",
      ],
      [
        "GitHub Actions",
        "github-actions",
        "I run ZapCODE’s tests and production build in CI.",
      ],
      [
        "GitHub",
        "github-icon",
        "I link each public project card to its GitHub repo.",
      ],
      [
        "Playwright",
        "playwright",
        "I capture desktop and mobile previews of apps built in ZapCODE.",
      ],
      [
        "API testing",
        "@test",
        "I upload a .txt résumé to ATS Precision and check for HTTP 400.",
      ],
    ],
  ],
  [
    "Security",
    [
      [
        "OAuth",
        "oauth",
        "After Google sign-in, SmartBookmark swaps a code for a session.",
      ],
      [
        "Spring Security",
        "spring-security",
        "I put Hospital Management’s dashboard behind a login.",
      ],
      [
        "Cloud security",
        "@shield",
        "I use row policies so only you can delete your SmartBookmark links.",
      ],
      [
        "Security monitoring",
        "@monitor",
        "I log ZapCODE’s MCP tool calls so I can review what ran.",
      ],
    ],
  ],
] as const;

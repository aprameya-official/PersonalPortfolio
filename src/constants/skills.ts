// Keep each bubble tied to a specific project and one observable use.
export const stack = [
  [
    "AI & retrieval",
    [
      [
        "AI agents",
        "@agent",
        "My ZapCODE agent edits the app as you refine your brief.",
      ],
      [
        "RAG",
        "@book",
        "I give ZapCODE relevant UI examples before it drafts a layout.",
      ],
      [
        "Vector search",
        "@search",
        "I use vector search to match a design brief to similar layouts.",
      ],
      [
        "Gemini",
        "google-gemini-icon",
        "Gemini turns design prompts into vectors I can compare.",
      ],
      [
        "MCP",
        "model-context-protocol-icon",
        "I query MCP servers to see which tools ZapCODE can use.",
      ],
      [
        "OpenAI",
        "openai-icon",
        "In ZapCODE, I grouped GPT models by provider for easier selection.",
      ],
      [
        "Claude",
        "claude-icon",
        "I added Claude to ZapCODE’s list of Anthropic models.",
      ],
    ],
  ],
  [
    "Languages",
    [
      [
        "Python",
        "python",
        "In ATS Precision, my Python code reads PDF and Word résumés.",
      ],
      [
        "TypeScript",
        "typescript-icon",
        "I defined types for each bookmark’s title, URL, owner and date.",
      ],
      [
        "JavaScript",
        "javascript",
        "TextCraft Pro keeps your last 50 analyses.",
      ],
      ["Java", "java", "I used a HashSet to find duplicates in LeetCode 217."],
      [
        "SQL",
        "@database",
        "I indexed bookmark owners and creation dates separately.",
      ],
      [
        "C++",
        "c-plusplus",
        "I reverse an integer to check whether it’s a palindrome.",
      ],
    ],
  ],
  [
    "Frontend",
    [
      [
        "React",
        "react",
        "Accept an edit in TextCraft Pro and React updates your draft.",
      ],
      [
        "Next.js",
        "nextjs-icon",
        "My Next.js page loads a local demo if Supabase isn’t set up.",
      ],
      [
        "Tailwind CSS",
        "tailwindcss-icon",
        "On wider screens, my bookmark fields sit side by side.",
      ],
      [
        "HTML5",
        "html-5",
        "My booking form uses the browser’s date and time picker.",
      ],
      [
        "Three.js",
        "threejs",
        "I use a 3D ray to tell a head pat from a belly tickle.",
      ],
      [
        "Thymeleaf",
        "thymeleaf-icon",
        "I turned doctor records into a list of booking options.",
      ],
    ],
  ],
  [
    "Backend",
    [
      [
        "FastAPI",
        "fastapi-icon",
        "My résumé API picks the right parser for Word or PDF files.",
      ],
      [
        "Node.js",
        "nodejs-icon",
        "In ATS Precision, a Node script backs up files before edits.",
      ],
      [
        "Spring Boot",
        "spring-boot",
        "My Spring controller handles appointment requests.",
      ],
      [
        "REST APIs",
        "@api",
        "In TextCraft Pro, one API call returns three suggested edits.",
      ],
    ],
  ],
  [
    "Data",
    [
      [
        "PostgreSQL",
        "postgresql",
        "I set up PostgreSQL to remove bookmarks with their owner’s account.",
      ],
      [
        "Supabase",
        "supabase-icon",
        "I check for duplicate IDs as bookmarks arrive from Supabase.",
      ],
      [
        "localStorage",
        "@database",
        "Your demo bookmarks stay in this browser as JSON.",
      ],
      [
        "MySQL",
        "mysql-icon",
        "I used Maven to add the MySQL driver to Hospital Management.",
      ],
      [
        "Prisma",
        "prisma",
        "I rank similar interface examples with Prisma SQL in ZapCODE.",
      ],
      [
        "Spring Data JPA",
        "spring-data",
        "I link each appointment to a doctor, a patient and a time slot.",
      ],
    ],
  ],
  [
    "Cloud & delivery",
    [
      [
        "Google Cloud",
        "google-cloud",
        "I configured the Google sign-in redirect for SmartBookmark.",
      ],
      [
        "Docker",
        "docker-icon",
        "I separated the build and runtime stages in ZapCODE’s Dockerfile.",
      ],
      [
        "Cloudflare R2",
        "cloudflare-icon",
        "Images you upload to ZapCODE go into my R2 bucket.",
      ],
      [
        "Vercel",
        "vercel-icon",
        "I route API calls to Python and page requests to React.",
      ],
      [
        "Vercel AI Gateway",
        "vercel-icon",
        "ATS Precision checks model pricing before a résumé review.",
      ],
    ],
  ],
  [
    "Dev tools & testing",
    [
      [
        "Git",
        "git-icon",
        "Here’s my commit for the portfolio’s theme and icons.",
      ],
      [
        "GitHub Actions",
        "github-actions",
        "My workflow runs ZapCODE’s tests before the Next.js build.",
      ],
      [
        "GitHub",
        "github-icon",
        "I keep the source for my public projects on GitHub.",
      ],
      [
        "Playwright",
        "playwright",
        "My tests move the cursor over elements in ZapCODE previews.",
      ],
      [
        "API testing",
        "@test",
        "I test that ATS Precision rejects plain text uploads.",
      ],
    ],
  ],
  [
    "Security",
    [
      ["OAuth", "oauth", "I exchange a sign-in code for a Supabase session."],
      [
        "Spring Security",
        "spring-security",
        "I kept sign-in and registration open to new users.",
      ],
      [
        "Cloud security",
        "@shield",
        "Only the owner can delete a saved bookmark.",
      ],
      [
        "Security monitoring",
        "@monitor",
        "ZapCODE logs each MCP tool call for me to review.",
      ],
    ],
  ],
] as const;

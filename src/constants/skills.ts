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
        "Sequence tagging",
        "@book",
        "My Odia model predicts where each label starts and ends, then combines its suggestions with vocabulary matches.",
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
        "In ATS Precision, I adjust image contrast before Tesseract reads the text.",
      ],
      [
        "TypeScript",
        "typescript-icon",
        "I typed each bookmark’s title, URL and optional favorite flag.",
      ],
      [
        "JavaScript",
        "javascript",
        "TextCraftPro keeps your edits if you change a draft while a scan is loading.",
      ],
      ["Java", "java", "I used a HashSet to find duplicates in LeetCode 217."],
      [
        "SQL",
        "@database",
        "I use a unique URL column to prevent duplicate bookmarks.",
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
        "In TextCraftPro, I keep the previous draft so you can undo an edit.",
      ],
      [
        "Next.js",
        "nextjs-icon",
        "SmartBookmark opens straight into the library, without a login screen.",
      ],
      [
        "Tailwind CSS",
        "tailwindcss-icon",
        "I use Tailwind’s sr-only class for the bookmark file picker.",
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
        "My résumé API returns the extracted text and flags pages that OCR missed.",
      ],
      [
        "Node.js",
        "nodejs-icon",
        "My ATS Precision development script backs up files before edits.",
      ],
      [
        "Spring Boot",
        "spring-boot",
        "My Spring controller handles appointment requests.",
      ],
      [
        "REST APIs",
        "@api",
        "TextCraftPro requests up to three alternatives for a selected passage.",
      ],
    ],
  ],
  [
    "Data",
    [
      [
        "SQLite",
        "@database",
        "I store Odia notes and labels in separate tables so each label points to its document.",
      ],
      [
        "PostgreSQL",
        "postgresql",
        "An earlier version of SmartBookmark used PostgreSQL to remove links when an account closed.",
      ],
      [
        "Supabase",
        "supabase-icon",
        "I used Supabase Realtime in an earlier version of SmartBookmark.",
      ],
      [
        "localStorage",
        "@database",
        "SmartBookmark reads older device-only bookmarks so you can import them.",
      ],
      [
        "MySQL",
        "mysql-icon",
        "My original Java hospital project uses MySQL. The live Wardline demo uses SQLite.",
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
        "Vercel Blob",
        "vercel-icon",
        "I keep each visitor’s schedule in a private file that expires 30 days after the last save.",
      ],
      [
        "Google Cloud",
        "google-cloud",
        "I configured Google sign-in for an earlier version of SmartBookmark.",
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
        "I test OCR in ATS Precision with PDF, PNG, JPEG and WebP uploads.",
      ],
    ],
  ],
  [
    "Security",
    [
      ["OAuth", "oauth", "I handled OAuth callbacks in SmartBookmark’s earlier sign-in flow."],
      [
        "Spring Security",
        "spring-security",
        "I kept sign-in and registration open to new users.",
      ],
      [
        "Cloud security",
        "@shield",
        "I use a secure cookie to keep each visitor’s bookmark library separate.",
      ],
      [
        "Security monitoring",
        "@monitor",
        "ZapCODE logs each MCP tool call for me to review.",
      ],
    ],
  ],
] as const;

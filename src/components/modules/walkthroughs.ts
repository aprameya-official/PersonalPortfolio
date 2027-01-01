type Step = [string, string, string];
export const walkthroughs: Record<string, [Step, Step, Step]> = {
  "Logic Arena": [
    ["Roadmap","Onboarding → 6 stages","A short diagnostic places learners across 6 ordered stages—Foundations, DSA, Core CS, Software Dev, Data & AI, and System Design—without locking away prerequisites."],
    ["Practice","Editor → isolated judge","Solutions in JS, Python, Java, C++, and C run against server-side test cases with hidden case redaction, diffs, and spaced-repetition review scheduling."],
    ["Labs","Concept → simulation","OS CPU scheduling, LRU paging, CIDR subnetting, in-memory Linux/Git terminals, and an arithmetic AST compiler run deterministically in the browser."]
  ],
  "ATS Precision": [
    ["Import","File → editable text","A text file opens locally. The FastAPI service extracts text from PDFs, Word files and images for review."],
    ["Compare","Browser → matched terms","For a posting asking for SQL, Python and Tableau, a draft containing only SQL and Python covers two of three terms. The report rounds that to 67%."],
    ["Track","Saved job → calendar","The tracker keeps each job’s draft and dates together. A calendar export adds an alert without giving the app access to your calendar."]
  ],
  "TextCraftPro": [
    ["Draft","Editor → protected text","A writer marks a product name or figure to keep before sending a passage for rewriting."],
    ["Review","Revision → sentence check","If 42 changes to 24, the comparison flags the changed figure. The writer can restore just that sentence."],
    ["Save","Editor → version history","Named drafts retain earlier versions. The writer can return to a saved version after reviewing an edit."]
  ],
  "SmartBookmark": [
    ["Index","Library → search index","The browser indexes titles, URLs, notes and tags. A link saved under Design/Type also appears under Design."],
    ["Match","URL → duplicate pair","A campaign link ending in ?utm_source=mail is compared with its clean URL. Other query parameters stay in the comparison."],
    ["Merge","Confirmation → library","A confirmed merge combines tags and notes. The extra bookmark goes to Trash so it remains recoverable."]
  ],
  "Wardline HMS": [
    ["Book","Reception → schedule","The scheduler checks working hours and conflicts for both the patient and doctor before a visit is saved."],
    ["Check in","Appointment → queue","Reception marks a scheduled visit as checked in. The queue can display just token numbers."],
    ["Settle","Payments → balance","On a fictional ₹800 bill, a ₹500 payment leaves ₹300 outstanding. Recording a ₹50 refund brings the balance to ₹350."]
  ],
  "Odia Clinical NER": [
    ["Annotate","Text → spans","The lab records the start, exclusive end and entity type of each selection. The browser keeps the source text alongside its offsets."],
    ["Predict","Tokens → proposed labels","The local sequence model uses context. In combined mode, exact vocabulary matches take priority over overlapping predictions."],
    ["Evaluate","Reviewed spans → F1","A match requires identical boundaries and label. Two matches, one missed span and one extra prediction give an F1 score of 66.7%."]
  ],
  "Personal Portfolio": [
    ["Build","Preact → HTML","The build produces static HTML for each page, so the main project text is present before the interactive layer loads."],
    ["Explore","Query → projects","A search for FastAPI filters the local project list by title, description and technology. No request to a search server is needed."],
    ["Animate","Preview → Three.js","A separate bundle loads the interactive penguin after a theme-aware preview. Visitors can navigate while the scene loads."]
  ]
};

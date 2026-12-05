# CodeCoach Studio — AI Learning Companion

An AI-powered, LeetCode-style Socratic coding & interview prep studio styled in a **Google Browser-tab + Green & White (Bright / Dark mode)** layout. Built with zero external runtime dependencies on Node.js (`>=20`).

---

## Features Implemented

- **Interview Question Bank (Excluding Binary Search):**
  - 8 frequently asked interview problems marked with **`★ Most Asked`** tags and **`Asked Companies`** badges (`Google`, `Amazon`, `Meta`, `Microsoft`, `Apple`, `Bloomberg`, `Adobe`, `Uber`, `Goldman Sachs`, `LinkedIn`, `Spotify`, `Asana`), plus a **`+ Custom Question`** mode:
    1. Two Sum (`Arrays & Hash Map`, Easy)
    2. Valid Parentheses (`Stack`, Easy)
    3. Best Time to Buy & Sell Stock (`Greedy & Sliding Window`, Easy)
    4. Maximum Subarray / Kadane’s (`Dynamic Programming`, Medium)
    5. Longest Substring Without Repeating Characters (`Sliding Window & Set`, Medium)
    6. Valid Anagram (`Hash Map & Frequency`, Easy)
    7. Merge Intervals (`Sorting & Intervals`, Medium)
    8. Product of Array Except Self (`Prefix & Suffix Arrays`, Medium)
  - Dedicated **Asked Companies** section and browser omnibox search/filter to browse questions by company.
- **Multi-Language Coding Workspace:** Switch between **JavaScript, Python, Java, Go (Golang), and Rust** with per-language starter templates.
- **Strict All-Tests-Pass Submit Gate:**
  - **JavaScript** executes directly in an isolated client-side Web Worker (`public/testWorker.js`, 1500ms timeout, zero server execution).
  - **Python, Java, Go, and Rust** are verified per test case via `POST /api/run/verify-tests` (server-side AI dry-run when configured, or offline structural verifier when unconfigured).
  - **Submit Solution** stays locked (`422 TESTS_NOT_PASSED`) until **every** test case passes.
- **Interactive Code Visualizer:** Step-by-step playback (`Prev`, `Play / Pause`, `Next`, `Reset`) showing array/string cells, pointer badges, and live variable/data-structure state (`GET /api/visualizer`).
- **Coding-Only Help Chatbot:** Toggleable assistant (`POST /api/chat/help`) that answers syntax, debugging, and Big-O complexity questions—and explicitly rejects unrelated or weird non-coding queries with **`Invalid question`**.
- **Bright & Dark Mode + Browser Chrome Layout:** Compact typography (`14px` base), green-and-white Bright theme, emerald Dark theme, and optional subtle Web Audio touch sound (`OFF` by default).
- **Socratic State Machine:** Server-enforced 3-turn, 2-hint, 1-clarification flow with `Demonstrated Understanding`, `Developing`, and `Getting Started` summary labels, prompt-injection guards, and `Fallback guidance — AI unavailable` labeling when AI is offline.

---

## Quick Start

```bash
cp .env.example .env
# Optional: set GEMINI_API_KEY in .env for live Gemini AI evaluation and chat
npm start
# Open http://localhost:3000
```

Run automated tests:
```bash
npm test
```

---

## Privacy & Security

- API keys (`GEMINI_API_KEY`, `AI_API_KEY`, `SESSION_SECRET`) live only on the server and are never sent to browser code or `/api/health`.
- Active run state is sealed in an authenticated **AES-256-GCM `stateToken`** (`src/core/stateCrypto.js`) so serverless deployments (like Vercel) remain stateless and tamper-proof without storing student data in a database.
- Untrusted learner code is never executed via `eval`/`exec` on the Node server; JavaScript tests run in an isolated browser Web Worker (`public/testWorker.js`) locked with `connect-src 'none'`.
- `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), and `.vercel/` so secrets never reach GitHub.

## Deploying to Vercel (No-Cost Serverless)

1. Import the GitHub repository into Vercel (uses [vercel.json](vercel.json) and [api/index.js](api/index.js) automatically).
2. In Vercel **Project Settings → Environment Variables**, add:
   - `SESSION_SECRET` (any long random string)
   - `GEMINI_API_KEY` (optional, from Google AI Studio for live AI)
3. Deploy — `AI_TIMEOUT_MS` automatically adjusts to `8000ms` on Vercel so requests never hit Vercel's 10s free-tier lambda timeout.

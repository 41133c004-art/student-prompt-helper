# Student AI Task Manager

A client-side SaaS-style workspace that helps university students plan assignments, generate and refine structured AI prompts, choose the most suitable external AI teammate, hand off prompts cleanly, and keep a local history of past work.

> **No Internal AI API:** This application does **not** connect to any paid AI API, embed an internal chatbot, or claim automated model rankings. It is a transparent assignment planner, prompt coordinator, and handover workspace built to work hand-in-hand with your own accounts on **ChatGPT**, **Claude**, **Google Gemini**, **Grok**, or **Other AI** platforms.

## Key Features

1. **Create My Assignment (Smart Assignment Builder)**
   - Supports all 6 core academic task categories (**Essay outline**, **Explain code**, **Study plan**, **Professional email to professor**, **Article summarization**, **Practice question generation**) plus **Custom assignment**.
   - Collects assignment topic, course/subject, pasted lecturer instructions, academic level (`Beginner`, `Intermediate`, `Advanced`), output style (`Simple`, `Detailed`, `Academic`, `Professional`), required word count, required format, deadline, special lecturer instructions, and additional requirements.
   - Runs a **local, rule-based analyzer** to highlight assignment type, main objectives, expected deliverables, key requirements, suggested approach, and missing details to clarify.

2. **Document Reader & Multi-File Upload (`.pdf`, `.docx`, `.pptx`, `.txt`)**
   - Drag-and-drop or browse multiple course documents at once (syllabi, lecture slides, articles, assignment briefs).
   - Extracts readable text **100% locally in the browser** (using PDF.js with local stream fallback for PDF, pure-JS ZIP + XML parsing for DOCX/PPTX, and native text reading for TXT), preserving headings, page numbers, and slide titles/order.
   - Displays filenames, types, sizes, extraction progress/status, editable content previews labeled by source document, per-document include/exclude toggles, and individual or bulk file removal.

3. **Editable Prompt & Structured Prompt Improvement**
   - Generates a structured Markdown prompt ready for external AI platforms.
   - Lets students edit the prompt directly and apply one-click template improvements (`+ Step-by-step reasoning`, `+ Quality & rubric check`, `+ Concise structure`, `+ Evidence & citations`) or reset back to the generated draft.

3. **Choose Your AI Teammate**
   - Recommends **ChatGPT**, **Claude**, **Google Gemini**, or **Grok** using transparent, rule-based matching on task category and brief signals (plus **Other AI** with preset or custom URLs).
   - Includes an **AI Teammates** comparison view so students can compare workflows and switch teammates anytime.

4. **Smart AI Handover System**
   - Dedicated **Copy Complete Prompt**, **Open ChatGPT**, **Open Claude**, **Open Gemini**, **Open Grok**, and **Open Other AI** buttons.
   - Clicking any Open AI button copies the edited prompt to the clipboard, saves the assignment to History, opens the chosen platform in a new tab, and displays honest instructions to paste (`Ctrl+V` / `Cmd+V`) and return anytime.

5. **Assignment History (`localStorage`)**
   - Automatically saves handed-over assignments (and supports manual **Save to History**).
   - Search saved assignments, **Reopen** inputs and prompts back into the workspace, **Copy Prompt**, **Delete** individual entries, or **Clear History**.

6. **Modern Responsive UI**
   - Purple/blue SaaS dashboard design, workflow progress stepper, collapsible Beginner Guide, persistent Light/Dark mode toggle, and responsive desktop/mobile layouts.

## Project Files

- [`index.html`](index.html) — Semantic HTML shell, navigation views, forms, and handover panels.
- [`style.css`](style.css) — Light/dark theme variables, responsive layout, cards, and animations.
- [`document-reader.js`](document-reader.js) — Local browser reader for `.pdf`, `.docx`, `.pptx`, and `.txt` files (ZIP/XML parsing, PDF.js integration + offline fallback, structure preservation).
- [`script.js`](script.js) — Task definitions, multi-file upload & preview UI, local assignment analyzer, prompt builder & improvers, rule-based AI teammate matching, handover logic, and `localStorage` history.
- [`test_app.js`](test_app.js) — Automated Node.js test suite covering HTML/CSS structure, validation, all task flows, prompt improvement, AI teammate selection & links, handover, clipboard, history, and dark mode.

## Workflow

1. Open `index.html` in any modern browser.
2. Pick a task category in **Create My Assignment**, fill in your details (or click **Fill example**), and click **Analyze Assignment & Generate Prompt**.
3. Review the local analysis, customize or improve the prompt if needed, and review or change your **AI Teammate**.
4. Click **Open ChatGPT / Claude / Gemini / Grok / Other AI** to copy your prompt and launch the platform in a new tab, paste it there, and return to review or iterate anytime.

## Running Tests

Requires Node.js (v18+):

```bash
node test_app.js
```

## Publishing with GitHub Pages

1. Create a new repository on GitHub (e.g., `student-ai-task-manager`) and push `index.html`, `style.css`, `document-reader.js`, `script.js`, and `README.md` to the `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then click **Save**.
5. After 1–2 minutes, GitHub Pages will publish your app at `https://<your-username>.github.io/<repo-name>/`.

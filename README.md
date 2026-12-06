# Student Prompt Helper

A clean, single-page web app that helps university students turn quick notes and assignment details into clear, structured AI prompts ready to paste into ChatGPT, Gemini, or Claude.

## Features

- **Zero dependencies:** Built with pure HTML, CSS, and JavaScript in a single [`index.html`](index.html) file — open it directly in any browser with no build step.
- **6 academic task templates:**
  - Write an essay outline
  - Explain this code
  - Create a study plan
  - Write a professional email to a professor
  - Summarize a long article
  - Generate practice questions
- **Dynamic forms:** Input fields automatically adapt to the selected task, with built-in example presets and inline validation.
- **One-click copy:** Generates a formatted prompt with word count and a Copy button (including clipboard fallback for local `file://` usage).
- **Light & dark mode:** Soft purple/blue palette with a persistent dark mode toggle and responsive layout for desktop and mobile.

## Usage

1. Download or clone this folder.
2. Double-click `index.html` (or serve the folder with any static file server).
3. Choose a task, fill in your course details (or click **Fill example** to try it out), and click **Generate Prompt**.
4. Click **Copy** and paste the prompt into your preferred AI assistant.

## Built with Antigravity

This project was created in **Antigravity**, Google DeepMind's agentic coding assistant:

1. **Architecture & UI:** Antigravity designed the self-contained single-file architecture in `index.html` using semantic HTML, CSS custom properties for light/dark theming, and a responsive CSS Grid layout.
2. **Task-Driven Prompt Engine:** Each study task is defined declaratively in JavaScript with tailored form fields, draft preservation when switching tasks, and structured prompt builders optimized for university workflows.
3. **Verification:** Verified with automated JavaScript/DOM tests covering all six task types, dynamic field rendering, required-field validation, prompt generation, clipboard copy, and dark mode toggling.

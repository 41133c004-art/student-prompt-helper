(function () {
  "use strict";

  const TASKS = [
    {
      id: "essay-outline",
      icon: "📝",
      label: "Write an essay outline",
      hint: "Structure thesis, sections & evidence",
      example: {
        topic: "How the printing press accelerated the spread of scientific ideas in 16th-century Europe",
        course: "HIST 204 — Early Modern Europe",
        length: "Standard essay (1,200–1,800 words)",
        thesis: "Beyond increasing literacy, standardized printed diagrams and errata lists transformed science into a cumulative, peer-verified enterprise.",
        keyPoints: "Elizabeth Eisenstein's print culture thesis, anatomical illustrations (Vesalius), shared astronomical tables, contrast with manuscript copying."
      },
      fields: [
        {
          name: "topic",
          label: "Essay topic or prompt",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "e.g., Analyze how urban green spaces mitigate heat islands and affect neighborhood equity..."
        },
        {
          name: "course",
          label: "Course / subject",
          type: "text",
          required: false,
          placeholder: "e.g., ENVS 210: Urban Sustainability"
        },
        {
          name: "length",
          label: "Target length",
          type: "select",
          required: false,
          options: [
            "Short reflection (500–800 words)",
            "Standard essay (1,200–1,800 words)",
            "Long research paper (2,500–4,000+ words)"
          ],
          defaultValue: "Standard essay (1,200–1,800 words)"
        },
        {
          name: "thesis",
          label: "Working thesis or angle",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Share your main argument or ask the AI to propose 2–3 thesis options..."
        },
        {
          name: "keyPoints",
          label: "Required readings, concepts, or key points",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: List authors, theories, case studies, or rubric criteria to include..."
        }
      ],
      buildPrompt: (v) => {
        const lines = [
          "You are an experienced university writing coach. Help me build a clear, rigorous academic essay outline — do not write the full essay for me, just the structured outline and planning guidance.",
          "",
          "## Assignment Context",
          `- **Essay Topic / Prompt:** ${v.topic}`,
          v.course ? `- **Course / Subject:** ${v.course}` : null,
          `- **Target Length:** ${v.length}`,
          v.thesis ? `- **Working Thesis / Angle:** ${v.thesis}` : "- **Working Thesis / Angle:** Not finalized yet — please propose 2 distinct, arguable thesis statements I can choose from.",
          v.keyPoints ? `- **Key Concepts / Readings to Incorporate:** ${v.keyPoints}` : null,
          "",
          "## What I Need You to Produce",
          "1. **Refined Thesis Statement:** Polish my working thesis (or offer 2 clear options) so it is specific, debatable, and appropriately scoped for the target length.",
          "2. **Section-by-Section Outline:**",
          "   - Introduction (hook, relevant context, thesis placement)",
          "   - Body sections with suggested word-count allocations, clear topic sentences, supporting evidence/examples, and analytical takeaways",
          "   - Counterargument & rebuttal section (how to address the strongest objection)",
          "   - Conclusion (synthesis of the argument and broader significance)",
          "3. **Evidence & Transition Checklist:** Highlight where I will need scholarly sources or primary evidence, and suggest logical transitions between sections."
        ];
        return lines.filter((line) => line !== null).join("\n");
      }
    },
    {
      id: "explain-code",
      icon: "💻",
      label: "Explain this code",
      hint: "Walk through logic, bugs & complexity",
      example: {
        language: "Python",
        level: "Intermediate CS student",
        goal: "Step-by-step walkthrough + potential edge cases",
        code: "def binary_search(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1",
        question: "Why does the loop condition use <= instead of <, and what happens if the list is empty?"
      },
      fields: [
        {
          name: "language",
          label: "Programming language",
          type: "select",
          required: false,
          options: [
            "Python",
            "JavaScript / TypeScript",
            "Java",
            "C / C++",
            "C#",
            "SQL",
            "R",
            "MATLAB",
            "Other / Auto-detect"
          ],
          defaultValue: "Python"
        },
        {
          name: "level",
          label: "Your current level",
          type: "select",
          required: false,
          options: [
            "Beginner (explain fundamentals clearly)",
            "Intermediate CS student",
            "Advanced (focus on internals & edge cases)"
          ],
          defaultValue: "Intermediate CS student"
        },
        {
          name: "goal",
          label: "Focus of the explanation",
          type: "select",
          required: false,
          fullWidth: true,
          options: [
            "Step-by-step walkthrough + potential edge cases",
            "High-level purpose and architecture only",
            "Find bugs, logic errors, or subtle pitfalls",
            "Time & space complexity analysis (Big-O)"
          ],
          defaultValue: "Step-by-step walkthrough + potential edge cases"
        },
        {
          name: "code",
          label: "Code snippet",
          type: "textarea",
          isCode: true,
          required: true,
          fullWidth: true,
          placeholder: "Paste the function, class, or script you want explained..."
        },
        {
          name: "question",
          label: "Specific question or confusing line",
          type: "text",
          required: false,
          fullWidth: true,
          placeholder: "Optional: e.g., Why is recursion used here? What does line 8 return?"
        }
      ],
      buildPrompt: (v) => {
        const langFence = v.language === "Other / Auto-detect" ? "" : v.language.split(" ")[0].toLowerCase();
        const lines = [
          "You are a patient computer science teaching assistant. Explain the following code clearly so I genuinely understand how it works.",
          "",
          "## Context",
          `- **Language:** ${v.language}`,
          `- **My Experience Level:** ${v.level}`,
          `- **Primary Goal:** ${v.goal}`,
          v.question ? `- **Specific Question:** ${v.question}` : null,
          "",
          "## Code to Explain",
          "```" + langFence,
          v.code,
          "```",
          "",
          "## Instructions for Your Explanation",
          "1. **Plain-English Summary:** In 2–3 sentences, explain what this code accomplishes overall.",
          "2. **Step-by-Step Trace:** Walk through the logic block by block (or with a small concrete example input showing how variables change).",
          "3. **Key Concepts & Syntax:** Briefly clarify any tricky syntax, idioms, or data structures used.",
          "4. **Edge Cases, Bugs & Complexity:** Point out potential bugs or edge cases (e.g., empty inputs, off-by-one errors, null values) and state the time and space complexity where relevant.",
          v.question ? "5. **Direct Answer:** Directly answer my specific question above." : null
        ];
        return lines.filter((line) => line !== null).join("\n");
      }
    },
    {
      id: "study-plan",
      icon: "📅",
      label: "Create a study plan",
      hint: "Turn syllabus & exam date into a schedule",
      example: {
        course: "BIO 202 — Cell & Molecular Biology Midterm",
        timeframe: "10 days until the exam, ~2 hours available per day",
        topics: "Membrane transport, cellular respiration, photosynthesis, DNA replication, transcription & translation, gene regulation (lac/trp operons)",
        weakAreas: "Oxidative phosphorylation steps and operon regulation mechanisms",
        method: "Active recall, practice questions & spaced review"
      },
      fields: [
        {
          name: "course",
          label: "Course / exam name",
          type: "text",
          required: true,
          placeholder: "e.g., MATH 240 Linear Algebra Final"
        },
        {
          name: "timeframe",
          label: "Time until exam & daily hours",
          type: "text",
          required: true,
          placeholder: "e.g., 2 weeks, 90 minutes on weekdays & 3 hours on weekends"
        },
        {
          name: "topics",
          label: "Topics / chapters to cover",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "List the syllabus units, lectures, or chapters included on the exam..."
        },
        {
          name: "weakAreas",
          label: "Hardest topics or weak spots",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Which concepts feel shakiest and need extra review time?"
        },
        {
          name: "method",
          label: "Preferred study approach",
          type: "select",
          required: false,
          fullWidth: true,
          options: [
            "Active recall, practice questions & spaced review",
            "Concept summaries first, then problem sets",
            "Flashcards + teaching concepts aloud (Feynman technique)",
            "Balanced mix of reading, problems & mock tests"
          ],
          defaultValue: "Active recall, practice questions & spaced review"
        }
      ],
      buildPrompt: (v) => {
        const lines = [
          "You are an academic success coach specializing in evidence-based learning strategies (spaced repetition, interleaving, and active recall). Create a realistic, actionable study plan for my upcoming exam.",
          "",
          "## Exam & Schedule Details",
          `- **Course / Exam:** ${v.course}`,
          `- **Available Time:** ${v.timeframe}`,
          `- **Topics to Cover:** ${v.topics}`,
          v.weakAreas ? `- **Priority Weak Areas:** ${v.weakAreas}` : null,
          `- **Preferred Study Style:** ${v.method}`,
          "",
          "## What I Need",
          "1. **Day-by-Day Schedule:** Break the plan into clear daily blocks that fit my available hours, prioritizing weak areas early while leaving buffer time before exam day.",
          "2. **Specific Daily Tasks:** Avoid vague goals like \"review Chapter 3\" — instead give concrete actions (e.g., \"solve 10 practice problems without notes, then review mistakes\").",
          "3. **Built-in Review Loops:** Schedule quick spaced-repetition check-ins and at least one timed self-test before the exam.",
          "4. **Quick Self-Check Criteria:** At the end of each phase, tell me how to verify I actually know the material before moving on."
        ];
        return lines.filter((line) => line !== null).join("\n");
      }
    },
    {
      id: "professor-email",
      icon: "✉️",
      label: "Write a professional email to a professor",
      hint: "Clear, polite & respectful academic email",
      example: {
        professorName: "Dr. Elena Alvarez",
        course: "ECON 301 — Econometrics (Section 02)",
        purpose: "Ask a question about course material / assignment",
        details: "I'm working on Problem Set 3, Question 4 (omitted variable bias). I derived the sign of the bias using the covariance of X1 and X2, but my result differs from the lecture slide example. Could I stop by office hours Thursday at 2 PM to check my setup?",
        tone: "Polite, concise & respectful"
      },
      fields: [
        {
          name: "professorName",
          label: "Professor's name & title",
          type: "text",
          required: false,
          placeholder: "e.g., Prof. Kim or Dr. Alvarez"
        },
        {
          name: "course",
          label: "Course name / section",
          type: "text",
          required: true,
          placeholder: "e.g., CS 102 (MWF 10:00 AM)"
        },
        {
          name: "purpose",
          label: "Purpose of the email",
          type: "select",
          required: false,
          options: [
            "Ask a question about course material / assignment",
            "Request a meeting / office hours appointment",
            "Request a deadline extension",
            "Follow up on a grade or feedback",
            "Notify about an absence",
            "Ask for a letter of recommendation / research opportunity"
          ],
          defaultValue: "Ask a question about course material / assignment"
        },
        {
          name: "tone",
          label: "Tone",
          type: "select",
          required: false,
          options: [
            "Polite, concise & respectful",
            "Formal & traditional",
            "Warm & appreciative"
          ],
          defaultValue: "Polite, concise & respectful"
        },
        {
          name: "details",
          label: "Key context & what you need",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "Explain the situation briefly, what you have already tried/checked, and what you are asking for..."
        }
      ],
      buildPrompt: (v) => {
        const lines = [
          "Help me write a clear, respectful email to my university professor that respects their time and follows academic etiquette.",
          "",
          "## Email Details",
          v.professorName ? `- **Recipient:** ${v.professorName}` : "- **Recipient:** Professor (leave a [Professor's Name] placeholder)",
          `- **Course:** ${v.course}`,
          `- **Purpose:** ${v.purpose}`,
          `- **Desired Tone:** ${v.tone}`,
          `- **Key Details & Request:** ${v.details}`,
          "",
          "## Output Requirements",
          "1. **Subject Line:** Provide 2 clear, informative subject line options (including the course code).",
          "2. **Email Draft:** Keep it concise (ideally under 150–180 words), polite, and easy to scan, with a clear greeting, context, specific ask, and professional sign-off (with placeholders for my name and student ID).",
          "3. **Quick Etiquette Check:** Flag anything I should double-check before hitting send (such as syllabus policy or attached files)."
        ];
        return lines.join("\n");
      }
    },
    {
      id: "summarize-article",
      icon: "📰",
      label: "Summarize a long article",
      hint: "Distill main claims, methods & takeaways",
      example: {
        course: "PSYC 315 — Cognitive Psychology",
        format: "Structured academic breakdown (Thesis, Evidence, Limitations)",
        focus: "How the study measured attention switching costs and whether the sample size supports the conclusion.",
        articleText: "[Paste your full journal article, news piece, or book chapter text here]"
      },
      fields: [
        {
          name: "course",
          label: "Course or purpose",
          type: "text",
          required: false,
          placeholder: "e.g., SOC 205 seminar prep or literature review"
        },
        {
          name: "format",
          label: "Summary format",
          type: "select",
          required: false,
          options: [
            "Structured academic breakdown (Thesis, Evidence, Limitations)",
            "Executive summary + bullet-point takeaways",
            "Plain-English explanation + key terms glossary",
            "Discussion prep (main claims + critical questions)"
          ],
          defaultValue: "Structured academic breakdown (Thesis, Evidence, Limitations)"
        },
        {
          name: "focus",
          label: "Specific angle or question to focus on",
          type: "text",
          required: false,
          fullWidth: true,
          placeholder: "Optional: e.g., Focus on methodology, policy implications, or definitions..."
        },
        {
          name: "articleText",
          label: "Article text or excerpt",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "Paste the article, abstract, or reading excerpt here..."
        }
      ],
      buildPrompt: (v) => {
        const lines = [
          "You are a careful academic research assistant. Summarize the text below accurately without inventing claims or details not present in the source.",
          "",
          "## Reading Context",
          v.course ? `- **Course / Use Case:** ${v.course}` : null,
          `- **Preferred Format:** ${v.format}`,
          v.focus ? `- **Focus Area:** ${v.focus}` : null,
          "",
          "## Source Text",
          "\"\"\"",
          v.articleText,
          "\"\"\"",
          "",
          "## Summary Requirements",
          "1. **One-Sentence Core Takeaway:** State the central thesis or finding in one crisp sentence.",
          "2. **Main Summary:** Follow the preferred format above using clear headings and concise bullet points.",
          "3. **Key Terms / Concepts:** Define any specialized terminology used in the reading.",
          "4. **Strengths, Limitations & Open Questions:** Note any limitations mentioned by the author or 2 thoughtful questions I could raise in class discussion."
        ];
        return lines.filter((line) => line !== null).join("\n");
      }
    },
    {
      id: "practice-questions",
      icon: "🧠",
      label: "Generate practice questions",
      hint: "Create exam-style quizzes with answer keys",
      example: {
        subject: "Data Structures — Binary Search Trees, AVL Rotations & Heaps",
        difficulty: "Exam-level (standard university)",
        questionType: "Mixed (multiple-choice, short answer & problem-solving)",
        count: "10 questions",
        answerMode: "Put a full answer key with explanations at the end",
        notes: "Focus on time complexity of insert/delete, identifying invalid BSTs, and tracing min-heapify."
      },
      fields: [
        {
          name: "subject",
          label: "Course / topic",
          type: "text",
          required: true,
          placeholder: "e.g., Organic Chemistry — SN1 vs. SN2 reactions"
        },
        {
          name: "difficulty",
          label: "Difficulty level",
          type: "select",
          required: false,
          options: [
            "Introductory (foundational recall & concepts)",
            "Exam-level (standard university)",
            "Challenging (multi-step application & synthesis)"
          ],
          defaultValue: "Exam-level (standard university)"
        },
        {
          name: "questionType",
          label: "Question format",
          type: "select",
          required: false,
          options: [
            "Mixed (multiple-choice, short answer & problem-solving)",
            "Multiple-choice only (with plausible distractors)",
            "Short-answer & conceptual questions",
            "Worked problems / case scenarios"
          ],
          defaultValue: "Mixed (multiple-choice, short answer & problem-solving)"
        },
        {
          name: "count",
          label: "Number of questions",
          type: "select",
          required: false,
          options: ["5 questions", "10 questions", "15 questions"],
          defaultValue: "10 questions"
        },
        {
          name: "answerMode",
          label: "Answer key style",
          type: "select",
          required: false,
          fullWidth: true,
          options: [
            "Put a full answer key with explanations at the end",
            "Interactive quiz mode (ask me one question at a time and grade my answer)",
            "Provide hints first, then full solutions separately"
          ],
          defaultValue: "Put a full answer key with explanations at the end"
        },
        {
          name: "notes",
          label: "Lecture notes, key terms, or syllabus scope",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Paste lecture notes, formulas, or specific subtopics to test..."
        }
      ],
      buildPrompt: (v) => {
        const lines = [
          "You are a university instructor designing high-quality exam practice material that tests genuine understanding rather than simple memorization.",
          "",
          "## Quiz Specifications",
          `- **Course / Topic:** ${v.subject}`,
          `- **Difficulty Level:** ${v.difficulty}`,
          `- **Question Format:** ${v.questionType}`,
          `- **Number of Questions:** ${v.count}`,
          `- **Answer Format:** ${v.answerMode}`,
          v.notes ? `- **Scope / Reference Notes:** ${v.notes}` : null,
          "",
          "## Instructions",
          "1. Write clear, unambiguous university-level questions that progress from core understanding to applied reasoning.",
          "2. For multiple-choice questions, include realistic distractors based on common student misconceptions.",
          "3. Follow the requested answer format above, explaining *why* the correct answer works (and why common traps are wrong)."
        ];
        return lines.filter((line) => line !== null).join("\n");
      }
    }
  ];

  // DOM elements
  const taskGridEl = document.getElementById("taskGrid");
  const activeTaskTitleEl = document.getElementById("activeTaskTitle");
  const dynamicFieldsEl = document.getElementById("dynamicFields");
  const promptFormEl = document.getElementById("promptForm");
  const outputCardEl = document.getElementById("outputCard");
  const promptOutputEl = document.getElementById("promptOutput");
  const wordCountBadgeEl = document.getElementById("wordCountBadge");
  const copyBtnEl = document.getElementById("copyBtn");
  const copyIconEl = document.getElementById("copyIcon");
  const copyTextEl = document.getElementById("copyText");
  const fillExampleBtnEl = document.getElementById("fillExampleBtn");
  const clearFieldsBtnEl = document.getElementById("clearFieldsBtn");
  const themeToggleEl = document.getElementById("themeToggle");
  const themeIconEl = document.getElementById("themeIcon");
  const themeTextEl = document.getElementById("themeText");

  let activeTaskId = TASKS[0].id;
  const formDrafts = {};
  let copyResetTimer = null;

  // Safe storage helpers
  function getStoredTheme() {
    try {
      return localStorage.getItem("student-prompt-helper-theme");
    } catch (err) {
      return null;
    }
  }

  function saveStoredTheme(theme) {
    try {
      localStorage.setItem("student-prompt-helper-theme", theme);
    } catch (err) {
      // Ignore storage errors in restricted environments
    }
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    themeToggleEl.setAttribute("aria-pressed", String(isDark));
    themeIconEl.textContent = isDark ? "☀️" : "🌙";
    themeTextEl.textContent = isDark ? "Light mode" : "Dark mode";
  }

  function initTheme() {
    const saved = getStoredTheme();
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  themeToggleEl.addEventListener("click", () => {
    const currentIsDark = document.documentElement.getAttribute("data-theme") === "dark";
    const nextTheme = currentIsDark ? "light" : "dark";
    applyTheme(nextTheme);
    saveStoredTheme(nextTheme);
  });

  function getActiveTask() {
    return TASKS.find((task) => task.id === activeTaskId) || TASKS[0];
  }

  function saveCurrentDraft() {
    const task = getActiveTask();
    const values = {};
    task.fields.forEach((field) => {
      const input = document.getElementById(`field-${field.name}`);
      if (input) {
        values[field.name] = input.value;
      }
    });
    formDrafts[task.id] = values;
  }

  function updateTaskButtonStates() {
    const buttons = taskGridEl.querySelectorAll(".task-btn");
    buttons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.taskId === activeTaskId));
    });
  }

  function renderTaskButtons() {
    taskGridEl.innerHTML = "";
    TASKS.forEach((task) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "task-btn";
      btn.dataset.taskId = task.id;
      btn.setAttribute("aria-pressed", String(task.id === activeTaskId));

      const icon = document.createElement("span");
      icon.className = "task-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = task.icon;

      const label = document.createElement("span");
      label.className = "task-label";
      label.textContent = task.label;

      const hint = document.createElement("span");
      hint.className = "task-hint";
      hint.textContent = task.hint;

      btn.append(icon, label, hint);
      btn.addEventListener("click", () => {
        if (task.id === activeTaskId) return;
        saveCurrentDraft();
        activeTaskId = task.id;
        updateTaskButtonStates();
        renderFormFields();
        hideOutput();
      });

      taskGridEl.appendChild(btn);
    });
  }

  function renderFormFields() {
    const task = getActiveTask();
    activeTaskTitleEl.textContent = `${task.icon} ${task.label}`;
    dynamicFieldsEl.innerHTML = "";
    const savedDraft = formDrafts[task.id] || {};

    task.fields.forEach((field) => {
      const wrapper = document.createElement("div");
      wrapper.className = field.fullWidth ? "field full-width" : "field";
      wrapper.dataset.fieldName = field.name;

      const label = document.createElement("label");
      label.setAttribute("for", `field-${field.name}`);
      label.textContent = field.label;

      if (field.required) {
        const req = document.createElement("span");
        req.className = "required-mark";
        req.textContent = "*";
        req.setAttribute("aria-hidden", "true");
        label.appendChild(req);
      } else {
        const opt = document.createElement("span");
        opt.className = "optional-tag";
        opt.textContent = "(optional)";
        label.appendChild(opt);
      }

      let control;
      if (field.type === "textarea") {
        control = document.createElement("textarea");
        if (field.isCode) {
          control.className = "is-code";
          control.spellcheck = false;
        }
      } else if (field.type === "select") {
        control = document.createElement("select");
        field.options.forEach((optionText) => {
          const option = document.createElement("option");
          option.value = optionText;
          option.textContent = optionText;
          control.appendChild(option);
        });
      } else {
        control = document.createElement("input");
        control.type = "text";
      }

      control.id = `field-${field.name}`;
      control.name = field.name;
      if (field.placeholder) {
        control.placeholder = field.placeholder;
      }
      if (field.required) {
        control.required = true;
      }

      if (Object.prototype.hasOwnProperty.call(savedDraft, field.name)) {
        control.value = savedDraft[field.name];
      } else if (field.defaultValue !== undefined) {
        control.value = field.defaultValue;
      }

      const errorMsg = document.createElement("span");
      errorMsg.className = "field-error";
      errorMsg.textContent = `Please enter ${field.label.toLowerCase()}.`;

      control.addEventListener("input", () => {
        wrapper.classList.remove("has-error");
        saveCurrentDraft();
      });

      control.addEventListener("change", () => {
        wrapper.classList.remove("has-error");
        saveCurrentDraft();
      });

      wrapper.append(label, control, errorMsg);
      dynamicFieldsEl.appendChild(wrapper);
    });
  }

  function hideOutput() {
    outputCardEl.classList.remove("visible");
  }

  function collectAndValidate() {
    const task = getActiveTask();
    const values = {};
    let firstInvalidControl = null;

    task.fields.forEach((field) => {
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      const control = document.getElementById(`field-${field.name}`);
      const rawValue = control ? control.value : "";
      const trimmedValue = field.isCode ? rawValue.trimEnd() : rawValue.trim();

      if (field.required && trimmedValue.length === 0) {
        if (wrapper) wrapper.classList.add("has-error");
        if (!firstInvalidControl) firstInvalidControl = control;
      } else {
        if (wrapper) wrapper.classList.remove("has-error");
      }

      values[field.name] = trimmedValue;
    });

    if (firstInvalidControl) {
      firstInvalidControl.focus();
      return null;
    }

    return values;
  }

  function showGeneratedPrompt(promptText) {
    promptOutputEl.textContent = promptText;
    const words = promptText.trim().split(/\s+/).filter(Boolean).length;
    wordCountBadgeEl.textContent = `${words} ${words === 1 ? "word" : "words"}`;
    outputCardEl.classList.add("visible");
    resetCopyButton();
    outputCardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function resetCopyButton() {
    if (copyResetTimer) {
      clearTimeout(copyResetTimer);
      copyResetTimer = null;
    }
    copyBtnEl.classList.remove("copied");
    copyIconEl.textContent = "📋";
    copyTextEl.textContent = "Copy";
  }

  async function copyPromptToClipboard() {
    const text = promptOutputEl.textContent;
    if (!text) return;

    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }

    if (!copied) {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        copied = document.execCommand("copy");
      } catch (err) {
        copied = false;
      }
      document.body.removeChild(helper);
    }

    if (copied) {
      copyBtnEl.classList.add("copied");
      copyIconEl.textContent = "✓";
      copyTextEl.textContent = "Copied!";
      if (copyResetTimer) clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(resetCopyButton, 2000);
    }
  }

  promptFormEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = collectAndValidate();
    if (!values) return;
    const task = getActiveTask();
    const generated = task.buildPrompt(values);
    showGeneratedPrompt(generated);
  });

  fillExampleBtnEl.addEventListener("click", () => {
    const task = getActiveTask();
    const example = task.example || {};
    task.fields.forEach((field) => {
      const control = document.getElementById(`field-${field.name}`);
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      if (control && example[field.name] !== undefined) {
        control.value = example[field.name];
      }
      if (wrapper) {
        wrapper.classList.remove("has-error");
      }
    });
    saveCurrentDraft();
  });

  clearFieldsBtnEl.addEventListener("click", () => {
    const task = getActiveTask();
    task.fields.forEach((field) => {
      const control = document.getElementById(`field-${field.name}`);
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      if (control) {
        control.value = field.defaultValue !== undefined ? field.defaultValue : "";
      }
      if (wrapper) {
        wrapper.classList.remove("has-error");
      }
    });
    delete formDrafts[task.id];
    hideOutput();
  });

  copyBtnEl.addEventListener("click", copyPromptToClipboard);

  // Initialize app
  initTheme();
  renderTaskButtons();
  renderFormFields();
})();

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "student-ai-task-manager-theme";
  const HISTORY_STORAGE_KEY = "student-ai-task-manager-history-v1";

  const AI_TEAMMATES = [
    {
      id: "chatgpt",
      name: "ChatGPT",
      icon: "💬",
      url: "https://chatgpt.com/",
      shortDesc: "General academic assistance, brainstorming, explanations and structured writing.",
      bestFor: "Step-by-step explanations, code walkthroughs, study plans, and practice questions.",
      idealTasks: "Explain code, Practice questions, Study plan, General tasks"
    },
    {
      id: "claude",
      name: "Claude",
      icon: "✍️",
      url: "https://claude.ai/",
      shortDesc: "Long documents, detailed analysis, writing and refinement.",
      bestFor: "Essay outlines, article summarization, nuanced emails, and long assignment briefs.",
      idealTasks: "Essay outline, Article summarization, Professional email"
    },
    {
      id: "gemini",
      name: "Google Gemini",
      icon: "🔷",
      url: "https://gemini.google.com/",
      shortDesc: "Research assistance and integration with Google's ecosystem.",
      bestFor: "Organizing study schedules, research planning, and exporting notes into Google Docs.",
      idealTasks: "Study plan, Research prep, Google Docs workflow"
    },
    {
      id: "grok",
      name: "Grok",
      icon: "⚡",
      url: "https://grok.com/",
      shortDesc: "Alternative perspectives, brainstorming and current-topic exploration.",
      bestFor: "Exploring counterarguments, recent topics, and fresh brainstorming angles.",
      idealTasks: "Current events, Debate prep, Alternative viewpoints"
    },
    {
      id: "other",
      name: "Other AI",
      icon: "🌐",
      url: "https://www.perplexity.ai/",
      shortDesc: "Choose another AI platform by entering or selecting its URL.",
      bestFor: "Specialized tools like Perplexity (cited search), Microsoft Copilot, or Poe.",
      idealTasks: "Custom workflows & external academic tools"
    }
  ];

  const TASKS = [
    {
      id: "essay-outline",
      icon: "📝",
      label: "Essay outline",
      hint: "Structure thesis, sections & evidence",
      example: {
        topic: "How the printing press accelerated the spread of scientific ideas in 16th-century Europe",
        course: "HIST 204 — Early Modern Europe",
        instructions: "Write a 1,500-word analytical essay examining how print culture reshaped early modern scientific collaboration. Include a clear thesis, counterargument, and at least 4 scholarly sources in Chicago format.",
        academicLevel: "Intermediate",
        outputStyle: "Academic",
        wordCount: "1,500 words",
        requiredFormat: "Structured essay outline (Chicago style)",
        deadline: "Next Thursday 11:59 PM",
        lecturerInstructions: "Engage with Elizabeth Eisenstein's print culture thesis and include one counterargument.",
        additionalRequirements: "Leave placeholders where I need to insert direct page citations.",
        thesis: "Standardized printed diagrams and errata lists transformed early modern science into a cumulative, peer-verified enterprise.",
        keyPoints: "Vesalius anatomical plates, shared astronomical tables, contrast with manuscript errors."
      },
      fields: [
        {
          name: "thesis",
          label: "Working thesis or angle",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Share your working thesis or ask the AI to suggest 2–3 arguable thesis options..."
        },
        {
          name: "keyPoints",
          label: "Required readings, concepts, or key arguments",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: List authors, theories, case studies, or rubric items to include..."
        }
      ],
      deliverables: [
        "Refined, arguable thesis statement (or 2 clear options)",
        "Section-by-section outline with topic sentences and word-count targets",
        "Counterargument, rebuttal, and evidence checklist"
      ]
    },
    {
      id: "explain-code",
      icon: "💻",
      label: "Explain code",
      hint: "Walk through logic, bugs & complexity",
      example: {
        topic: "Binary search implementation and loop boundary reasoning",
        course: "CS 201 — Data Structures & Algorithms",
        instructions: "Explain how this search function works, trace it with a sample array, and analyze its Big-O time and space complexity.",
        academicLevel: "Intermediate",
        outputStyle: "Detailed",
        wordCount: "500–700 words",
        requiredFormat: "Step-by-step code walkthrough with trace table",
        deadline: "Lab quiz on Tuesday",
        lecturerInstructions: "Explain why integer division and boundary updates prevent infinite loops.",
        additionalRequirements: "Include 2 edge cases (empty list and single-element list).",
        language: "Python",
        goal: "Step-by-step walkthrough + potential edge cases",
        code: "def binary_search(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1",
        question: "Why does the loop condition use <= instead of <, and what happens if nums is empty?"
      },
      fields: [
        {
          name: "language",
          label: "Programming language",
          type: "select",
          options: ["Python", "JavaScript / TypeScript", "Java", "C / C++", "C#", "SQL", "R", "MATLAB", "Other / Auto-detect"],
          defaultValue: "Python"
        },
        {
          name: "goal",
          label: "Explanation focus",
          type: "select",
          options: [
            "Step-by-step walkthrough + potential edge cases",
            "High-level purpose and architecture",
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
      deliverables: [
        "Plain-English summary of what the code accomplishes",
        "Line-by-line / block-by-block execution trace with sample input",
        "Edge-case check, potential bugs, and Big-O complexity notes"
      ]
    },
    {
      id: "study-plan",
      icon: "📅",
      label: "Study plan",
      hint: "Turn syllabus & exam date into a schedule",
      example: {
        topic: "Cell & Molecular Biology Midterm Preparation",
        course: "BIO 202 — Cell & Molecular Biology",
        instructions: "Build a practical study schedule covering Chapters 4–9 using active recall and spaced review before the midterm exam.",
        academicLevel: "Intermediate",
        outputStyle: "Detailed",
        wordCount: "Structured daily table",
        requiredFormat: "Day-by-day checklist with review loops",
        deadline: "Exam in 10 days",
        lecturerInstructions: "Focus heavily on metabolic pathways and operon regulation diagrams.",
        additionalRequirements: "Keep sessions realistic (~2 hours per day) with one timed mock test.",
        timeframe: "10 days until exam, ~2 hours per day",
        topics: "Membrane transport, cellular respiration, photosynthesis, DNA replication, transcription & translation, lac/trp operons",
        weakAreas: "Oxidative phosphorylation steps and operon regulation mechanisms",
        studyMethod: "Active recall, practice questions & spaced review"
      },
      fields: [
        {
          name: "timeframe",
          label: "Time available & daily hours",
          type: "text",
          required: true,
          placeholder: "e.g., 2 weeks, 90 mins on weekdays & 3 hrs on weekends"
        },
        {
          name: "studyMethod",
          label: "Preferred study approach",
          type: "select",
          options: [
            "Active recall, practice questions & spaced review",
            "Concept summaries first, then problem sets",
            "Flashcards + Feynman teach-back technique",
            "Balanced mix of reading, problems & mock tests"
          ],
          defaultValue: "Active recall, practice questions & spaced review"
        },
        {
          name: "topics",
          label: "Topics / chapters to cover",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "List the syllabus units, lectures, or chapters included..."
        },
        {
          name: "weakAreas",
          label: "Hardest topics or weak spots",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Which concepts need extra review time?"
        }
      ],
      deliverables: [
        "Day-by-day study schedule aligned with available hours",
        "Concrete active-recall tasks rather than vague review blocks",
        "Spaced-repetition check-ins and pre-exam self-test criteria"
      ]
    },
    {
      id: "professor-email",
      icon: "✉️",
      label: "Professional email to professor",
      hint: "Clear, polite & respectful academic email",
      example: {
        topic: "Question about Problem Set 3 omitted variable bias",
        course: "ECON 301 — Econometrics (Section 02)",
        instructions: "Draft a short, respectful email asking if I can attend Thursday office hours to verify my derivation on Problem Set 3, Question 4.",
        academicLevel: "Intermediate",
        outputStyle: "Professional",
        wordCount: "Under 160 words",
        requiredFormat: "Email with 2 subject line options",
        deadline: "Before Wednesday afternoon",
        lecturerInstructions: "Always include course code and section number in the subject line.",
        additionalRequirements: "Include placeholders for my full name and student ID.",
        professorName: "Dr. Elena Alvarez",
        emailPurpose: "Ask a question about course material / assignment",
        emailDetails: "I derived the sign of the bias using Cov(X1, X2), but my result differs from slide 14. I already re-checked the algebra and textbook Ch. 5."
      },
      fields: [
        {
          name: "professorName",
          label: "Professor's name & title",
          type: "text",
          required: false,
          placeholder: "e.g., Dr. Alvarez or Prof. Kim"
        },
        {
          name: "emailPurpose",
          label: "Purpose of the email",
          type: "select",
          options: [
            "Ask a question about course material / assignment",
            "Request office hours / meeting",
            "Request a deadline extension",
            "Follow up on grade or feedback",
            "Report an absence",
            "Inquire about research or recommendation letter"
          ],
          defaultValue: "Ask a question about course material / assignment"
        },
        {
          name: "emailDetails",
          label: "Specific context & ask",
          type: "textarea",
          required: true,
          fullWidth: true,
          placeholder: "Explain briefly what you already checked and what specific help or answer you are requesting..."
        }
      ],
      deliverables: [
        "2 clear, informative subject line options with course code",
        "Concise, respectful email draft ready to customize",
        "Quick pre-send etiquette & attachment checklist"
      ]
    },
    {
      id: "summarize-article",
      icon: "📰",
      label: "Article summarization",
      hint: "Distill main claims, methods & takeaways",
      example: {
        topic: "Attention-switching costs in digital multitasking environments",
        course: "PSYC 315 — Cognitive Psychology",
        instructions: "Summarize this empirical article for seminar discussion, highlighting the central thesis, methodology, sample limitations, and 2 discussion questions.",
        academicLevel: "Advanced",
        outputStyle: "Academic",
        wordCount: "400–500 words",
        requiredFormat: "Structured academic breakdown + glossary",
        deadline: "Seminar tomorrow at 10:00 AM",
        lecturerInstructions: "Do not invent findings not explicitly supported by the text.",
        additionalRequirements: "Define any statistical or cognitive psychology terms.",
        summaryFormat: "Structured academic breakdown (Thesis, Methods, Evidence, Limitations)",
        focusAngle: "How attention switching was measured and sample size limitations",
        articleText: "[Paste your full journal article, reading excerpt, or research abstract here]"
      },
      fields: [
        {
          name: "summaryFormat",
          label: "Summary format",
          type: "select",
          options: [
            "Structured academic breakdown (Thesis, Methods, Evidence, Limitations)",
            "Executive summary + bullet-point takeaways",
            "Plain-English explanation + key terms glossary",
            "Seminar discussion prep (claims + critical questions)"
          ],
          defaultValue: "Structured academic breakdown (Thesis, Methods, Evidence, Limitations)"
        },
        {
          name: "focusAngle",
          label: "Specific angle or question to focus on",
          type: "text",
          required: false,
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
      deliverables: [
        "One-sentence core thesis or finding",
        "Structured breakdown matching your chosen format",
        "Key terms glossary, author-stated limitations, and discussion questions"
      ]
    },
    {
      id: "practice-questions",
      icon: "🧠",
      label: "Practice question generation",
      hint: "Create exam-style quizzes with answer keys",
      example: {
        topic: "Binary Search Trees, AVL Rotations & Min-Heaps",
        course: "CS 202 — Algorithms & Complexity",
        instructions: "Generate exam-style practice questions that test tree invariants, rotation cases, and heapify time complexity.",
        academicLevel: "Intermediate",
        outputStyle: "Detailed",
        wordCount: "10 questions + answer key",
        requiredFormat: "Mixed MCQ, short answer & trace problems",
        deadline: "Midterm next Monday",
        lecturerInstructions: "Include realistic distractors based on common student errors.",
        additionalRequirements: "Keep the full answer key in a separate section at the bottom.",
        questionType: "Mixed (multiple-choice, short answer & problem-solving)",
        questionCount: "10 questions",
        answerMode: "Put a full answer key with explanations at the end",
        notes: "Cover insert/delete Big-O, identifying invalid BSTs, LL/LR rotations, and array-based min-heapify."
      },
      fields: [
        {
          name: "questionType",
          label: "Question format",
          type: "select",
          options: [
            "Mixed (multiple-choice, short answer & problem-solving)",
            "Multiple-choice only (with plausible distractors)",
            "Short-answer & conceptual questions",
            "Worked problems / case scenarios"
          ],
          defaultValue: "Mixed (multiple-choice, short answer & problem-solving)"
        },
        {
          name: "questionCount",
          label: "Number of questions",
          type: "select",
          options: ["5 questions", "10 questions", "15 questions"],
          defaultValue: "10 questions"
        },
        {
          name: "answerMode",
          label: "Answer key preference",
          type: "select",
          fullWidth: true,
          options: [
            "Put a full answer key with explanations at the end",
            "Interactive quiz mode (ask one question at a time and grade my reply)",
            "Provide hints first, then full explanations separately"
          ],
          defaultValue: "Put a full answer key with explanations at the end"
        },
        {
          name: "notes",
          label: "Lecture notes, formulas, or syllabus scope",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "Optional: Paste lecture notes or subtopics to test..."
        }
      ],
      deliverables: [
        "Set of clear university-level questions progressing in depth",
        "Realistic multiple-choice distractors targeting common misconceptions",
        "Structured answer key with explanations"
      ]
    },
    {
      id: "custom-assignment",
      icon: "🎯",
      label: "Custom assignment",
      hint: "Flexible planner for any university brief",
      example: {
        topic: "Renewable Microgrid Feasibility Case Study",
        course: "ENG 310 — Sustainable Energy Systems",
        instructions: "Prepare a structured framework to evaluate solar + battery microgrid feasibility for a rural campus, covering technical sizing, cost drivers, and reliability risks.",
        academicLevel: "Advanced",
        outputStyle: "Professional",
        wordCount: "2,000 words",
        requiredFormat: "Executive case report with comparison table",
        deadline: "Friday, 5:00 PM",
        lecturerInstructions: "Include sensitivity assumptions and clearly label any estimates I must verify with course data.",
        additionalRequirements: "Flag calculation steps rather than inventing local utility tariffs.",
        customGoal: "Help me structure the analysis, highlight formulas needed, and propose section headings."
      },
      fields: [
        {
          name: "customGoal",
          label: "What you want the AI teammate to help with",
          type: "textarea",
          required: false,
          fullWidth: true,
          placeholder: "e.g., Break down the rubric, suggest an analytical framework, check my argument structure..."
        }
      ],
      deliverables: [
        "Structured plan aligned to your pasted assignment brief",
        "Clear section breakdown, key criteria, and assumptions checklist",
        "Actionable next steps ready for your review"
      ]
    }
  ];

  const IMPROVEMENT_SNIPPETS = {
    reasoning: {
      heading: "### Reasoning & Transparency",
      body: "- Walk through your reasoning step by step before giving final conclusions so I can follow and verify every stage."
    },
    selfcheck: {
      heading: "### Self-Check Against Requirements",
      body: "- At the end of your response, include a short checklist confirming how each assignment objective and lecturer instruction was addressed, and flag any gaps I need to fill myself."
    },
    clarity: {
      heading: "### Formatting & Clarity",
      body: "- Use clear Markdown headings, concise bullet points, and bold key terms so the output is easy to scan and revise."
    },
    sources: {
      heading: "### Evidence & Academic Integrity",
      body: "- Do not fabricate citations, page numbers, or statistics. Whenever external scholarly evidence is needed, insert a `[CITE: description of needed source]` placeholder."
    }
  };

  // DOM References
  const navTabs = document.querySelectorAll(".nav-tab");
  const views = document.querySelectorAll(".app-view");
  const guideToggleEl = document.getElementById("guideToggle");
  const beginnerGuideEl = document.getElementById("beginnerGuide");
  const closeGuideBtnEl = document.getElementById("closeGuideBtn");
  const themeToggleEl = document.getElementById("themeToggle");
  const themeIconEl = document.getElementById("themeIcon");
  const themeTextEl = document.getElementById("themeText");
  const historyCountBadgeEl = document.getElementById("historyCountBadge");

  const progressStepsEl = document.getElementById("progressSteps");
  const taskGridEl = document.getElementById("taskGrid");
  const activeTaskHeadingEl = document.getElementById("activeTaskHeading");
  const taskSpecificSectionEl = document.getElementById("taskSpecificSection");
  const dynamicFieldsEl = document.getElementById("dynamicFields");
  const assignmentFormEl = document.getElementById("assignmentForm");
  const fillExampleBtnEl = document.getElementById("fillExampleBtn");
  const clearFieldsBtnEl = document.getElementById("clearFieldsBtn");

  const resultsSectionEl = document.getElementById("resultsSection");
  const analysisGridEl = document.getElementById("analysisGrid");
  const promptOutputEl = document.getElementById("promptOutput");
  const wordCountBadgeEl = document.getElementById("wordCountBadge");
  const charCountBadgeEl = document.getElementById("charCountBadge");
  const copyBtnEl = document.getElementById("copyBtn");
  const copyIconEl = document.getElementById("copyIcon");
  const copyTextEl = document.getElementById("copyText");
  const resetPromptBtnEl = document.getElementById("resetPromptBtn");
  const saveHistoryBtnEl = document.getElementById("saveHistoryBtn");
  const improveButtons = document.querySelectorAll("[data-improve]");

  const teammateSectionEl = document.getElementById("teammateSection");
  const teammateGridEl = document.getElementById("teammateGrid");
  const recommendationReasonEl = document.getElementById("recommendationReason");
  const acceptRecommendedBtnEl = document.getElementById("acceptRecommendedBtn");
  const openCompareBtnEl = document.getElementById("openCompareBtn");
  const otherAiPanelEl = document.getElementById("otherAiPanel");
  const customAiUrlEl = document.getElementById("customAiUrl");
  const customAiErrorEl = document.getElementById("customAiError");

  const handoverSectionEl = document.getElementById("handoverSection");
  const selectedAiBadgeEl = document.getElementById("selectedAiBadge");
  const copyCompleteBtnEl = document.getElementById("copyCompleteBtn");
  const handoverBannerEl = document.getElementById("handoverBanner");
  const handoverBannerTitleEl = document.getElementById("handoverBannerTitle");
  const handoverBannerTextEl = document.getElementById("handoverBannerText");
  const fallbackLaunchLinkEl = document.getElementById("fallbackLaunchLink");
  const reCopyBtnEl = document.getElementById("reCopyBtn");

  const compareGridEl = document.getElementById("compareGrid");
  const compareTableBodyEl = document.getElementById("compareTableBody");

  const historyListEl = document.getElementById("historyList");
  const historyEmptyEl = document.getElementById("historyEmpty");
  const historySearchEl = document.getElementById("historySearch");
  const clearHistoryBtnEl = document.getElementById("clearHistoryBtn");
  const clearHistoryConfirmEl = document.getElementById("clearHistoryConfirm");
  const confirmClearHistoryBtnEl = document.getElementById("confirmClearHistoryBtn");
  const cancelClearHistoryBtnEl = document.getElementById("cancelClearHistoryBtn");

  // Document Upload & Preview DOM References
  const uploadDropzoneEl = document.getElementById("uploadDropzone");
  const fileInputEl = document.getElementById("fileInput");
  const uploadBulkActionsEl = document.getElementById("uploadBulkActions");
  const uploadedSummaryBadgeEl = document.getElementById("uploadedSummaryBadge");
  const removeAllFilesBtnEl = document.getElementById("removeAllFilesBtn");
  const uploadedFilesListEl = document.getElementById("uploadedFilesList");
  const extractedPreviewSectionEl = document.getElementById("extractedPreviewSection");
  const includedDocsBadgeEl = document.getElementById("includedDocsBadge");
  const extractedDocsContainerEl = document.getElementById("extractedDocsContainer");

  // Application State
  let activeTaskId = TASKS[0].id;
  const taskFieldDrafts = {};
  let uploadedDocuments = [];
  let lastGeneratedPrompt = "";
  let currentAnalysis = null;
  let recommendedAiId = "claude";
  let selectedAiId = "claude";
  let copyTimer = null;
  let hasGenerated = false;
  let hasHandedOver = false;

  // Storage Helpers
  function safeGetItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function safeSetItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      // Ignore storage errors in restricted modes
    }
  }

  function loadHistory() {
    const raw = safeGetItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveHistoryList(items) {
    safeSetItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    updateHistoryBadge(items.length);
  }

  function updateHistoryBadge(count) {
    historyCountBadgeEl.textContent = String(count);
  }

  // Theme
  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    themeToggleEl.setAttribute("aria-pressed", String(isDark));
    themeIconEl.textContent = isDark ? "☀️" : "🌙";
    themeTextEl.textContent = isDark ? "Light" : "Dark";
  }

  function initTheme() {
    const saved = safeGetItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  themeToggleEl.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    safeSetItem(THEME_STORAGE_KEY, next);
  });

  // View Navigation & Beginner Guide
  function switchView(viewName) {
    views.forEach((view) => {
      const isTarget = view.id === `view-${viewName}`;
      view.classList.toggle("active", isTarget);
      view.hidden = !isTarget;
    });
    navTabs.forEach((tab) => {
      const isTarget = tab.dataset.view === viewName;
      tab.classList.toggle("active", isTarget);
      if (isTarget) {
        tab.setAttribute("aria-current", "page");
      } else {
        tab.removeAttribute("aria-current");
      }
    });
    if (viewName === "history") {
      renderHistoryList();
    }
  }

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  document.querySelectorAll("[data-go-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goView));
  });

  function setGuideVisibility(visible) {
    beginnerGuideEl.hidden = !visible;
    guideToggleEl.setAttribute("aria-expanded", String(visible));
  }

  guideToggleEl.addEventListener("click", () => {
    setGuideVisibility(beginnerGuideEl.hidden);
  });

  closeGuideBtnEl.addEventListener("click", () => setGuideVisibility(false));

  // Progress Stepper
  function updateProgressIndicator() {
    const steps = progressStepsEl.querySelectorAll(".progress-step");
    steps.forEach((el) => {
      const stepNum = Number(el.dataset.step);
      el.classList.remove("is-active", "is-done");
      if (!hasGenerated) {
        if (stepNum === 1) el.classList.add("is-active");
      } else if (!hasHandedOver) {
        if (stepNum <= 3) el.classList.add(stepNum < 3 ? "is-done" : "is-active");
        else el.classList.add("is-active");
      } else {
        el.classList.add("is-done");
      }
    });
  }

  // Task Category Rendering
  function getActiveTask() {
    return TASKS.find((t) => t.id === activeTaskId) || TASKS[0];
  }

  function saveCurrentTaskDraft() {
    const task = getActiveTask();
    const values = {};
    task.fields.forEach((field) => {
      const control = document.getElementById(`field-${field.name}`);
      if (control) values[field.name] = control.value;
    });
    taskFieldDrafts[task.id] = values;
  }

  function updateTaskButtonStates() {
    taskGridEl.querySelectorAll(".task-btn").forEach((btn) => {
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
        saveCurrentTaskDraft();
        activeTaskId = task.id;
        updateTaskButtonStates();
        renderTaskSpecificFields();
      });

      taskGridEl.appendChild(btn);
    });
  }

  function renderTaskSpecificFields() {
    const task = getActiveTask();
    activeTaskHeadingEl.textContent = `${task.icon} ${task.label} — Assignment Details`;
    dynamicFieldsEl.innerHTML = "";
    const draft = taskFieldDrafts[task.id] || {};

    taskSpecificSectionEl.hidden = task.fields.length === 0;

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
          const opt = document.createElement("option");
          opt.value = optionText;
          opt.textContent = optionText;
          control.appendChild(opt);
        });
      } else {
        control = document.createElement("input");
        control.type = "text";
      }

      control.id = `field-${field.name}`;
      control.name = field.name;
      if (field.placeholder) control.placeholder = field.placeholder;
      if (field.required) control.required = true;

      if (Object.prototype.hasOwnProperty.call(draft, field.name)) {
        control.value = draft[field.name];
      } else if (field.defaultValue !== undefined) {
        control.value = field.defaultValue;
      }

      const errorMsg = document.createElement("span");
      errorMsg.className = "field-error";
      errorMsg.textContent = `Please enter ${field.label.toLowerCase()}.`;

      control.addEventListener("input", () => {
        wrapper.classList.remove("has-error");
        saveCurrentTaskDraft();
      });
      control.addEventListener("change", () => {
        wrapper.classList.remove("has-error");
        saveCurrentTaskDraft();
      });

      wrapper.append(label, control, errorMsg);
      dynamicFieldsEl.appendChild(wrapper);
    });
  }

  // Document Upload & Local Extraction
  function getIncludedDocuments() {
    return uploadedDocuments.filter(
      (doc) => doc.status === "success" && doc.included && doc.text.trim().length > 0
    );
  }

  function formatBytes(bytes) {
    if (window.DocumentReader && window.DocumentReader.formatFileSize) {
      return window.DocumentReader.formatFileSize(bytes);
    }
    const size = Number(bytes) || 0;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  function renderUploadedFiles() {
    const hasFiles = uploadedDocuments.length > 0;
    uploadBulkActionsEl.hidden = !hasFiles;
    uploadedFilesListEl.hidden = !hasFiles;

    const readyDocs = uploadedDocuments.filter((d) => d.status === "success");
    const includedDocs = getIncludedDocuments();
    uploadedSummaryBadgeEl.textContent = `${uploadedDocuments.length} ${uploadedDocuments.length === 1 ? "file" : "files"}`;
    includedDocsBadgeEl.textContent = `${includedDocs.length} of ${readyDocs.length} included`;

    uploadedFilesListEl.innerHTML = "";
    uploadedDocuments.forEach((doc) => {
      const card = document.createElement("div");
      card.className = doc.status === "error" ? "uploaded-file-card is-error" : "uploaded-file-card";

      const main = document.createElement("div");
      main.className = "uploaded-file-main";

      const titleRow = document.createElement("div");
      titleRow.className = "uploaded-file-title";

      const nameEl = document.createElement("span");
      nameEl.className = "uploaded-file-name";
      nameEl.textContent = doc.name;

      const typePill = document.createElement("span");
      typePill.className = "file-type-pill";
      typePill.textContent = (doc.fileType || "file").toUpperCase();

      const sizeEl = document.createElement("span");
      sizeEl.className = "file-size-text";
      sizeEl.textContent = formatBytes(doc.size);

      titleRow.append(nameEl, typePill, sizeEl);

      const statusRow = document.createElement("div");
      statusRow.className = "file-status-row";

      const statusPill = document.createElement("span");
      const statusDetail = document.createElement("span");

      if (doc.status === "reading") {
        statusPill.className = "status-pill is-reading";
        statusPill.textContent = `${doc.progress}%`;
        statusDetail.textContent = doc.progressMsg || "Extracting text...";
      } else if (doc.status === "success") {
        statusPill.className = "status-pill is-success";
        statusPill.textContent = "Extracted";
        const words = doc.text.trim() ? doc.text.trim().split(/\s+/).length : 0;
        statusDetail.textContent = `${words} words${doc.meta ? ` • ${doc.meta}` : ""}`;
      } else {
        statusPill.className = "status-pill is-error";
        statusPill.textContent = "Error";
        statusDetail.textContent = doc.error || "Could not extract text.";
      }

      statusRow.append(statusPill, statusDetail);
      main.append(titleRow, statusRow);

      if (doc.status === "reading") {
        const track = document.createElement("div");
        track.className = "file-progress-track";
        const fill = document.createElement("div");
        fill.className = "file-progress-fill";
        fill.style.width = `${Math.max(8, Math.min(100, doc.progress))}%`;
        track.appendChild(fill);
        main.appendChild(track);
      }

      const actions = document.createElement("div");
      actions.className = "uploaded-file-actions";

      if (doc.status === "success") {
        const toggleLabel = document.createElement("label");
        toggleLabel.className = "include-toggle";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(doc.included);
        checkbox.addEventListener("change", () => {
          doc.included = checkbox.checked;
          renderUploadedFiles();
          renderExtractedPreviews();
        });
        const span = document.createElement("span");
        span.textContent = "Include";
        toggleLabel.append(checkbox, span);
        actions.appendChild(toggleLabel);
      }

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "ghost-btn danger-ghost";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        uploadedDocuments = uploadedDocuments.filter((d) => d.id !== doc.id);
        renderUploadedFiles();
        renderExtractedPreviews();
      });

      actions.appendChild(removeBtn);
      card.append(main, actions);
      uploadedFilesListEl.appendChild(card);
    });
  }

  function renderExtractedPreviews() {
    const readyDocs = uploadedDocuments.filter((d) => d.status === "success");
    extractedPreviewSectionEl.hidden = readyDocs.length === 0;
    extractedDocsContainerEl.innerHTML = "";

    readyDocs.forEach((doc, idx) => {
      const card = document.createElement("div");
      card.className = doc.included ? "doc-preview-card" : "doc-preview-card is-excluded";

      const head = document.createElement("div");
      head.className = "doc-preview-head";

      const sourceInfo = document.createElement("div");
      sourceInfo.className = "doc-preview-source";
      const sourceLabel = document.createElement("span");
      sourceLabel.textContent = `Document ${idx + 1}: ${doc.name}`;
      const typeBadge = document.createElement("span");
      typeBadge.className = "file-type-pill";
      typeBadge.textContent = (doc.fileType || "txt").toUpperCase();
      sourceInfo.append(sourceLabel, typeBadge);

      if (doc.meta) {
        const metaBadge = document.createElement("span");
        metaBadge.className = "meta-badge";
        metaBadge.textContent = doc.meta;
        sourceInfo.appendChild(metaBadge);
      }

      const includeBadge = document.createElement("label");
      includeBadge.className = "include-toggle";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(doc.included);
      cb.addEventListener("change", () => {
        doc.included = cb.checked;
        renderUploadedFiles();
        renderExtractedPreviews();
      });
      const cbText = document.createElement("span");
      cbText.textContent = doc.included ? "Included in prompt" : "Excluded";
      includeBadge.append(cb, cbText);

      head.append(sourceInfo, includeBadge);

      const textarea = document.createElement("textarea");
      textarea.className = "doc-preview-textarea";
      textarea.value = doc.text;
      textarea.setAttribute("aria-label", `Extracted text from ${doc.name}`);
      textarea.addEventListener("input", () => {
        doc.text = textarea.value;
        renderUploadedFiles();
      });

      card.append(head, textarea);
      extractedDocsContainerEl.appendChild(card);
    });
  }

  async function processUploadedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const reader = window.DocumentReader;
    if (!reader || typeof reader.extractFile !== "function") {
      return;
    }

    const tasks = files.map(async (file) => {
      const detectedType = reader.detectFileType(file);
      const docRecord = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name || "Untitled file",
        size: file.size || 0,
        fileType: detectedType || (file.name && file.name.split(".").pop()) || "unknown",
        status: "reading",
        progress: 10,
        progressMsg: "Starting extraction...",
        meta: "",
        text: "",
        included: true,
        error: ""
      };

      uploadedDocuments.push(docRecord);
      renderUploadedFiles();

      try {
        const result = await reader.extractFile(file, (pct, msg) => {
          docRecord.progress = pct;
          docRecord.progressMsg = msg;
          renderUploadedFiles();
        });
        docRecord.status = "success";
        docRecord.fileType = result.fileType || docRecord.fileType;
        docRecord.text = result.text || "";
        docRecord.meta = result.meta || "";
        docRecord.progress = 100;
        docRecord.progressMsg = "Complete";
      } catch (err) {
        docRecord.status = "error";
        docRecord.included = false;
        docRecord.error = (err && err.message) || "Failed to extract text from file.";
      }

      renderUploadedFiles();
      renderExtractedPreviews();
    });

    await Promise.all(tasks);
  }

  if (uploadDropzoneEl && fileInputEl) {
    uploadDropzoneEl.addEventListener("click", () => {
      fileInputEl.click();
    });

    uploadDropzoneEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fileInputEl.click();
      }
    });

    uploadDropzoneEl.addEventListener("dragover", (event) => {
      event.preventDefault();
      uploadDropzoneEl.classList.add("is-dragover");
    });

    uploadDropzoneEl.addEventListener("dragleave", () => {
      uploadDropzoneEl.classList.remove("is-dragover");
    });

    uploadDropzoneEl.addEventListener("drop", (event) => {
      event.preventDefault();
      uploadDropzoneEl.classList.remove("is-dragover");
      const files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length > 0) {
        processUploadedFiles(files);
      }
    });

    fileInputEl.addEventListener("change", () => {
      if (fileInputEl.files && fileInputEl.files.length > 0) {
        processUploadedFiles(fileInputEl.files);
        fileInputEl.value = "";
      }
    });
  }

  if (removeAllFilesBtnEl) {
    removeAllFilesBtnEl.addEventListener("click", () => {
      uploadedDocuments = [];
      renderUploadedFiles();
      renderExtractedPreviews();
    });
  }

  // Collect & Validate Assignment Form
  function getCoreFieldValues() {
    const ids = [
      "topic",
      "course",
      "instructions",
      "academicLevel",
      "outputStyle",
      "wordCount",
      "requiredFormat",
      "deadline",
      "lecturerInstructions",
      "additionalRequirements"
    ];
    const data = {};
    ids.forEach((id) => {
      const el = document.getElementById(`field-${id}`);
      data[id] = el ? el.value.trim() : "";
    });
    return data;
  }

  function collectAndValidateForm() {
    const task = getActiveTask();
    const core = getCoreFieldValues();
    const includedDocs = getIncludedDocuments();
    const taskFields = {};
    let firstInvalid = null;

    // Validate topic (required)
    const topicWrapper = assignmentFormEl.querySelector('[data-field-name="topic"]');
    const topicControl = document.getElementById("field-topic");
    if (!core.topic) {
      if (topicWrapper) topicWrapper.classList.add("has-error");
      firstInvalid = topicControl;
    } else if (topicWrapper) {
      topicWrapper.classList.remove("has-error");
    }

    // Validate dynamic task fields (allow uploaded docs to satisfy articleText or study topics)
    task.fields.forEach((field) => {
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      const control = document.getElementById(`field-${field.name}`);
      const raw = control ? control.value : "";
      const val = field.isCode ? raw.trimEnd() : raw.trim();
      const satisfiedByUpload =
        includedDocs.length > 0 &&
        ((task.id === "summarize-article" && field.name === "articleText") ||
          (task.id === "study-plan" && field.name === "topics"));

      if (field.required && val.length === 0 && !satisfiedByUpload) {
        if (wrapper) wrapper.classList.add("has-error");
        if (!firstInvalid) firstInvalid = control;
      } else if (wrapper) {
        wrapper.classList.remove("has-error");
      }
      taskFields[field.name] = val;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      taskId: task.id,
      taskLabel: task.label,
      taskIcon: task.icon,
      core,
      taskFields,
      includedDocs: includedDocs.map((doc) => ({
        name: doc.name,
        fileType: doc.fileType,
        meta: doc.meta,
        text: doc.text.trim()
      }))
    };
  }

  // Local Rule-Based Assignment Analyzer (No Fake AI API)
  function analyzeAssignment(payload) {
    const task = getActiveTask();
    const { core, taskFields, includedDocs = [] } = payload;
    const docsCombined = includedDocs.map((d) => d.text).join("\n");
    const combinedText = `${core.topic} ${core.instructions} ${core.lecturerInstructions} ${core.additionalRequirements} ${docsCombined}`.toLowerCase();

    // Detect secondary signals from pasted instructions and uploaded documents
    const signals = [];
    if (/\b(apa|mla|chicago|harvard|ieee|cite|citation|peer-reviewed|references)\b/.test(combinedText)) {
      signals.push("Formal citation/referencing rules detected");
    }
    if (/\b(rubric|grading|criteria|marks|points)\b/.test(combinedText)) {
      signals.push("Rubric or grading criteria mentioned");
    }
    if (/\b(code|function|algorithm|python|java|javascript|sql|debug|complexity)\b/.test(combinedText)) {
      signals.push("Technical / programming focus detected");
    }
    if (/\b(2025|2026|current|recent|news|trend|today|debate)\b/.test(combinedText)) {
      signals.push("Current-topic or multi-perspective angle detected");
    }

    const objectives = [
      `Address "${core.topic}" at the ${core.academicLevel} university level using a ${core.outputStyle} tone.`,
      core.instructions
        ? `Follow the pasted brief: ${core.instructions.slice(0, 140)}${core.instructions.length > 140 ? "..." : ""}`
        : includedDocs.length > 0
          ? `Use the ${includedDocs.length} included uploaded document(s) to complete the ${task.label.toLowerCase()} task.`
          : `Complete the ${task.label.toLowerCase()} workflow with clear structure.`
    ];

    const docSummary =
      includedDocs.length > 0
        ? `Uploaded sources (${includedDocs.length}): ${includedDocs.map((d) => `${d.name} (${d.fileType.toUpperCase()})`).join(", ")}`
        : null;

    const requirements = [
      `Academic level: ${core.academicLevel} | Style: ${core.outputStyle}`,
      core.course ? `Course: ${core.course}` : "Course: Not specified",
      core.wordCount ? `Target length: ${core.wordCount}` : "Length: Flexible / unspecified",
      core.requiredFormat ? `Format: ${core.requiredFormat}` : "Format: Standard structured Markdown",
      core.deadline ? `Deadline: ${core.deadline}` : null,
      docSummary,
      core.lecturerInstructions ? `Lecturer constraint: ${core.lecturerInstructions}` : null,
      core.additionalRequirements ? `Extra constraint: ${core.additionalRequirements}` : null,
      ...signals
    ].filter(Boolean);

    const suggestedApproach = [];
    if (core.academicLevel === "Beginner") {
      suggestedApproach.push("Start with plain-language definitions and concrete examples before technical terminology.");
    } else if (core.academicLevel === "Advanced") {
      suggestedApproach.push("Prioritize critical evaluation, trade-offs, methodology, and scholarly rigor.");
    } else {
      suggestedApproach.push("Balance clear conceptual explanations with university-level analytical depth.");
    }
    if (includedDocs.length > 0) {
      suggestedApproach.push("Ground the AI response directly in your uploaded documents and double-check page/slide references.");
    }
    suggestedApproach.push("Use the generated prompt with the recommended AI teammate, review critically against your rubric, and verify all facts/sources.");

    const missingInfo = [];
    if (!core.course) missingInfo.push("Course or subject name (helps set disciplinary terminology).");
    if (!core.instructions && includedDocs.length === 0) {
      missingInfo.push("Pasted lecturer instructions, grading rubric, or uploaded document.");
    }
    if (!core.wordCount && task.id !== "explain-code") missingInfo.push("Required word count or length limit.");
    if (!core.requiredFormat) missingInfo.push("Required format or citation style (e.g., APA, MLA, IEEE).");
    if (!core.lecturerInstructions) missingInfo.push("Special lecturer preferences or constraints.");
    if (task.id === "essay-outline" && !taskFields.thesis) {
      missingInfo.push("Working thesis (the prompt will ask the AI to propose 2 options).");
    }
    if (missingInfo.length === 0) {
      missingInfo.push("All key assignment details are provided! You are ready for handover.");
    }

    return {
      assignmentType: `${task.icon} ${task.label}`,
      objectives,
      deliverables: task.deliverables,
      requirements,
      suggestedApproach,
      missingInfo
    };
  }

  function renderAnalysis(analysis) {
    analysisGridEl.innerHTML = "";

    const blocks = [
      { title: "Assignment Type", text: analysis.assignmentType },
      { title: "Main Objectives", list: analysis.objectives },
      { title: "Expected Deliverables", list: analysis.deliverables },
      { title: "Important Requirements", list: analysis.requirements },
      { title: "Suggested Approach", list: analysis.suggestedApproach },
      {
        title: "Missing Info to Clarify",
        list: analysis.missingInfo,
        isWarning: analysis.missingInfo[0] !== "All key assignment details are provided! You are ready for handover."
      }
    ];

    blocks.forEach((block) => {
      const card = document.createElement("div");
      card.className = block.isWarning ? "analysis-item is-warning" : "analysis-item";

      const h3 = document.createElement("h3");
      h3.textContent = block.title;
      card.appendChild(h3);

      if (block.text) {
        const p = document.createElement("p");
        p.textContent = block.text;
        card.appendChild(p);
      } else if (block.list) {
        const ul = document.createElement("ul");
        block.list.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }

      analysisGridEl.appendChild(card);
    });
  }

  // Comprehensive Prompt Builder
  function buildAssignmentPrompt(payload) {
    const { taskId, taskLabel, core, taskFields, includedDocs = [] } = payload;

    const levelGuide = {
      Beginner: "Explain concepts in accessible, foundational language with clear examples and minimal jargon.",
      Intermediate: "Use standard undergraduate university depth with clear analytical structure and accurate terminology.",
      Advanced: "Use rigorous upper-year / graduate-level analysis, nuanced trade-offs, and scholarly precision."
    };

    const styleGuide = {
      Simple: "Keep sentences straightforward, concise, and easy to follow.",
      Detailed: "Provide thorough, step-by-step explanations and concrete examples.",
      Academic: "Adopt a formal, objective academic tone suitable for university coursework.",
      Professional: "Use polished, crisp, practical communication."
    };

    const lines = [
      `You are acting as an expert university tutor and academic collaborator helping me prepare my **${taskLabel}** assignment.`,
      "",
      "## 1. Assignment Overview",
      `- **Task Category:** ${taskLabel}`,
      `- **Topic / Title:** ${core.topic}`,
      core.course ? `- **Course / Subject:** ${core.course}` : null,
      `- **Academic Level:** ${core.academicLevel} — ${levelGuide[core.academicLevel]}`,
      `- **Output Style:** ${core.outputStyle} — ${styleGuide[core.outputStyle]}`,
      core.wordCount ? `- **Target Word Count / Scope:** ${core.wordCount}` : null,
      core.requiredFormat ? `- **Required Format:** ${core.requiredFormat}` : null,
      core.deadline ? `- **Deadline Context:** ${core.deadline}` : null,
      "",
      core.instructions ? "## 2. Pasted Assignment Instructions\n\"\"\"\n" + core.instructions + "\n\"\"\"\n" : null
    ];

    // Task-specific section
    lines.push("## 3. Task-Specific Inputs & Deliverables");
    if (taskId === "essay-outline") {
      lines.push(
        taskFields.thesis
          ? `- **Working Thesis / Angle:** ${taskFields.thesis}`
          : "- **Working Thesis:** Not finalized yet — propose 2 strong, arguable thesis statements I can choose from.",
        taskFields.keyPoints ? `- **Key Readings / Concepts:** ${taskFields.keyPoints}` : null,
        includedDocs.length > 0 ? "- Ground your outline in the uploaded reference document(s) below (referencing pages/sections where helpful)." : null,
        "- Do **not** write the full essay for me; produce a detailed section-by-section outline with topic sentences, evidence slots, counterargument/rebuttal, and transition ideas."
      );
    } else if (taskId === "explain-code") {
      const langFence = taskFields.language === "Other / Auto-detect" ? "" : taskFields.language.split(" ")[0].toLowerCase();
      lines.push(
        `- **Programming Language:** ${taskFields.language}`,
        `- **Focus:** ${taskFields.goal}`,
        taskFields.question ? `- **Specific Question:** ${taskFields.question}` : null,
        "",
        "```" + langFence,
        taskFields.code,
        "```",
        "",
        includedDocs.length > 0 ? "- Also connect your explanation to any uploaded lecture notes or lab instructions below." : null,
        "- Provide a plain-English summary, a step-by-step trace with an example input, edge cases/potential bugs, and time/space complexity."
      );
    } else if (taskId === "study-plan") {
      lines.push(
        `- **Time Available:** ${taskFields.timeframe}`,
        `- **Preferred Study Method:** ${taskFields.studyMethod}`,
        taskFields.topics
          ? `- **Topics to Cover:** ${taskFields.topics}`
          : "- **Topics to Cover:** Extract the syllabus units and schedule from the uploaded course document(s) below.",
        taskFields.weakAreas ? `- **Priority Weak Areas:** ${taskFields.weakAreas}` : null,
        "- Create a realistic day-by-day schedule with concrete active-recall tasks, spaced review loops, and pre-exam self-check criteria."
      );
    } else if (taskId === "professor-email") {
      lines.push(
        taskFields.professorName ? `- **Recipient:** ${taskFields.professorName}` : "- **Recipient:** [Professor's Name]",
        `- **Email Purpose:** ${taskFields.emailPurpose}`,
        `- **Context & Request:** ${taskFields.emailDetails}`,
        includedDocs.length > 0 ? "- Reference relevant specifics from the uploaded document(s) below without making the email overly long." : null,
        "- Provide 2 clear subject line options (with course code), a concise respectful email draft ready to personalize, and a quick etiquette checklist."
      );
    } else if (taskId === "summarize-article") {
      lines.push(
        `- **Summary Format:** ${taskFields.summaryFormat}`,
        taskFields.focusAngle ? `- **Focus Angle:** ${taskFields.focusAngle}` : null,
        taskFields.articleText ? "\n\"\"\"\n" + taskFields.articleText + "\n\"\"\"\n" : null,
        includedDocs.length > 0 ? "- Summarize the uploaded article/document(s) below (alongside any pasted excerpt above)." : null,
        "- Summarize strictly from the provided source text without inventing claims. Include a one-sentence core takeaway, main structured summary, key terms glossary, and author-noted limitations or discussion questions."
      );
    } else if (taskId === "practice-questions") {
      lines.push(
        `- **Question Format:** ${taskFields.questionType}`,
        `- **Number of Questions:** ${taskFields.questionCount}`,
        `- **Answer Key Preference:** ${taskFields.answerMode}`,
        taskFields.notes ? `- **Reference Notes / Scope:** ${taskFields.notes}` : null,
        includedDocs.length > 0 ? "- Base your practice questions directly on the uploaded lecture slides/notes below." : null,
        "- Design unambiguous university-level questions with realistic distractors and clear explanations."
      );
    } else {
      lines.push(
        taskFields.customGoal ? `- **Specific Assistance Needed:** ${taskFields.customGoal}` : null,
        includedDocs.length > 0 ? "- Use the uploaded course document(s) below as primary context." : null,
        "- Break down the assignment into clear sections, key concepts, and actionable steps while highlighting any assumptions or missing data I must verify."
      );
    }

    if (includedDocs.length > 0) {
      lines.push("", "## 4. Uploaded Reference Documents");
      lines.push("Read and reference the extracted document text below carefully, preserving source context:");
      includedDocs.forEach((doc, idx) => {
        const metaInfo = [doc.fileType ? doc.fileType.toUpperCase() : null, doc.meta || null]
          .filter(Boolean)
          .join(" — ");
        lines.push(
          "",
          `### Document ${idx + 1}: ${doc.name}${metaInfo ? ` (${metaInfo})` : ""}`,
          "\"\"\"",
          doc.text,
          "\"\"\""
        );
      });
    }

    if (core.lecturerInstructions || core.additionalRequirements) {
      lines.push("", "## Special Constraints & Lecturer Notes");
      if (core.lecturerInstructions) lines.push(`- **Lecturer Instructions:** ${core.lecturerInstructions}`);
      if (core.additionalRequirements) lines.push(`- **Additional Requirements:** ${core.additionalRequirements}`);
    }

    lines.push(
      "",
      "## Collaboration Rules",
      "- Do not invent citations, facts, or data not provided above.",
      "- When referencing uploaded materials, cite the document name (and page or slide number if shown).",
      "- If anything in my brief is ambiguous, list brief clarifying questions before or after your main response."
    );

    return lines.filter((l) => l !== null).join("\n");
  }

  // Rule-Based AI Teammate Recommendation (Transparent Rules)
  function recommendAiTeammate(payload) {
    const { taskId, core, taskFields, includedDocs = [] } = payload;
    const docsText = includedDocs.map((d) => d.text).join("\n");
    const text = `${core.topic} ${core.instructions} ${core.additionalRequirements} ${docsText}`.toLowerCase();
    const totalDocChars = docsText.length;
    const isLongSource =
      totalDocChars > 1200 ||
      (taskFields.articleText && taskFields.articleText.length > 1200) ||
      core.instructions.length > 900;

    if (/\b(2025|2026|current|recent|news|trend|today|social media|public debate|counter-perspective)\b/.test(text)) {
      return {
        id: "grok",
        reason: "Rule match: Current-topic exploration or alternative perspectives detected in your brief — Grok is suited for exploring fresh angles and recent discussions."
      };
    }

    if (taskId === "essay-outline" || taskId === "summarize-article" || isLongSource) {
      return {
        id: "claude",
        reason: totalDocChars > 1200
          ? "Rule match: Long uploaded document(s) or detailed writing analysis — Claude is well suited for long documents, detailed synthesis, and refinement."
          : "Rule match: Essay structure or article synthesis — Claude is well suited for structured long-form academic drafting."
      };
    }

    if (taskId === "study-plan" || /\b(google docs|google drive|google calendar|research)\b/.test(text)) {
      return {
        id: "gemini",
        reason: "Rule match: Study planning or research organization — Google Gemini pairs smoothly with research workflows and Google's Docs/Calendar ecosystem."
      };
    }

    return {
      id: "chatgpt",
      reason: `Rule match: ${payload.taskLabel} benefits from clear step-by-step explanations, structured formatting, and interactive Q&A — ChatGPT is a strong general-purpose fit.`
    };
  }

  function renderTeammateCards() {
    teammateGridEl.innerHTML = "";
    AI_TEAMMATES.forEach((ai) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "teammate-card";
      btn.dataset.aiId = ai.id;
      btn.setAttribute("aria-pressed", String(ai.id === selectedAiId));

      const top = document.createElement("div");
      top.className = "teammate-top";

      const title = document.createElement("span");
      title.className = "teammate-name";
      title.textContent = `${ai.icon} ${ai.name}`;
      top.appendChild(title);

      if (ai.id === recommendedAiId) {
        const badge = document.createElement("span");
        badge.className = "rec-badge";
        badge.textContent = "Recommended";
        top.appendChild(badge);
      }

      const desc = document.createElement("span");
      desc.className = "teammate-desc";
      desc.textContent = ai.shortDesc;

      btn.append(top, desc);
      btn.addEventListener("click", () => selectAiTeammate(ai.id));
      teammateGridEl.appendChild(btn);
    });
  }

  function selectAiTeammate(aiId) {
    selectedAiId = aiId;
    teammateGridEl.querySelectorAll(".teammate-card").forEach((card) => {
      card.setAttribute("aria-pressed", String(card.dataset.aiId === selectedAiId));
    });
    otherAiPanelEl.hidden = selectedAiId !== "other";
    customAiErrorEl.hidden = true;

    const ai = AI_TEAMMATES.find((a) => a.id === selectedAiId) || AI_TEAMMATES[0];
    selectedAiBadgeEl.textContent = `Selected: ${ai.name}`;

    document.querySelectorAll("[data-launch-ai]").forEach((btn) => {
      btn.classList.toggle("is-selected-ai", btn.dataset.launchAi === selectedAiId);
    });
  }

  acceptRecommendedBtnEl.addEventListener("click", () => {
    selectAiTeammate(recommendedAiId);
  });

  openCompareBtnEl.addEventListener("click", () => {
    switchView("teammates");
  });

  document.querySelectorAll("[data-preset-url]").forEach((btn) => {
    btn.addEventListener("click", () => {
      customAiUrlEl.value = btn.dataset.presetUrl;
      customAiErrorEl.hidden = true;
      selectAiTeammate("other");
    });
  });

  // Comparison View Rendering
  function renderCompareView() {
    compareGridEl.innerHTML = "";
    compareTableBodyEl.innerHTML = "";

    AI_TEAMMATES.forEach((ai) => {
      const card = document.createElement("div");
      card.className = "compare-card";

      const h3 = document.createElement("h3");
      h3.textContent = `${ai.icon} ${ai.name}`;

      const p1 = document.createElement("p");
      p1.textContent = ai.shortDesc;

      const p2 = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = "Best for: ";
      const span = document.createElement("span");
      span.textContent = ai.bestFor;
      p2.append(strong, span);

      const useBtn = document.createElement("button");
      useBtn.type = "button";
      useBtn.className = "ghost-btn";
      useBtn.textContent = `Choose ${ai.name}`;
      useBtn.addEventListener("click", () => {
        selectAiTeammate(ai.id);
        switchView("workspace");
        if (hasGenerated) {
          teammateSectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });

      card.append(h3, p1, p2, useBtn);
      compareGridEl.appendChild(card);

      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.textContent = `${ai.icon} ${ai.name}`;
      const td2 = document.createElement("td");
      td2.textContent = ai.bestFor;
      const td3 = document.createElement("td");
      td3.textContent = ai.idealTasks;
      const td4 = document.createElement("td");
      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "ghost-btn";
      rowBtn.textContent = "Select";
      rowBtn.addEventListener("click", () => {
        selectAiTeammate(ai.id);
        switchView("workspace");
      });
      td4.appendChild(rowBtn);
      tr.append(td1, td2, td3, td4);
      compareTableBodyEl.appendChild(tr);
    });
  }

  // Prompt Editor Counts & Improvement Buttons
  function updatePromptCounts() {
    const text = promptOutputEl.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    wordCountBadgeEl.textContent = `${words} ${words === 1 ? "word" : "words"}`;
    charCountBadgeEl.textContent = `${text.length} chars`;
  }

  function refreshImproveChipStates() {
    const text = promptOutputEl.value;
    improveButtons.forEach((btn) => {
      const snippet = IMPROVEMENT_SNIPPETS[btn.dataset.improve];
      const applied = snippet && text.includes(snippet.heading);
      btn.classList.toggle("is-applied", Boolean(applied));
    });
  }

  promptOutputEl.addEventListener("input", () => {
    updatePromptCounts();
    refreshImproveChipStates();
  });

  improveButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.improve;
      const snippet = IMPROVEMENT_SNIPPETS[key];
      if (!snippet) return;
      if (promptOutputEl.value.includes(snippet.heading)) return;

      const prefix = promptOutputEl.value.trimEnd();
      promptOutputEl.value = `${prefix}\n\n${snippet.heading}\n${snippet.body}`;
      updatePromptCounts();
      refreshImproveChipStates();
    });
  });

  resetPromptBtnEl.addEventListener("click", () => {
    if (!lastGeneratedPrompt) return;
    promptOutputEl.value = lastGeneratedPrompt;
    updatePromptCounts();
    refreshImproveChipStates();
  });

  // Clipboard Helper
  async function copyTextToClipboard(text) {
    if (!text) return false;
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
    return copied;
  }

  function showCopyFeedback(btn, iconEl, textEl, labelDefault) {
    if (copyTimer) clearTimeout(copyTimer);
    btn.classList.add("copied");
    if (iconEl) iconEl.textContent = "✓";
    if (textEl) textEl.textContent = "Copied!";
    copyTimer = setTimeout(() => {
      btn.classList.remove("copied");
      if (iconEl) iconEl.textContent = "📋";
      if (textEl) textEl.textContent = labelDefault;
    }, 2000);
  }

  copyBtnEl.addEventListener("click", async () => {
    const ok = await copyTextToClipboard(promptOutputEl.value);
    if (ok) showCopyFeedback(copyBtnEl, copyIconEl, copyTextEl, "Copy Prompt");
  });

  copyCompleteBtnEl.addEventListener("click", async () => {
    const ok = await copyTextToClipboard(promptOutputEl.value);
    if (ok) {
      handoverBannerEl.hidden = false;
      handoverBannerTitleEl.textContent = "Prompt copied to clipboard";
      handoverBannerTextEl.textContent = "Your complete prompt is copied. Choose an Open AI button below or switch tabs to paste it.";
      fallbackLaunchLinkEl.hidden = true;
    }
  });

  reCopyBtnEl.addEventListener("click", async () => {
    await copyTextToClipboard(promptOutputEl.value);
  });

  // History Persistence
  function saveCurrentAssignmentToHistory(aiIdForRecord) {
    const core = getCoreFieldValues();
    if (!core.topic || !promptOutputEl.value.trim()) return null;

    const task = getActiveTask();
    saveCurrentTaskDraft();
    const ai = AI_TEAMMATES.find((a) => a.id === aiIdForRecord) || AI_TEAMMATES[0];

    const record = {
      id: `asg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      taskId: task.id,
      taskLabel: task.label,
      taskIcon: task.icon,
      core,
      taskFields: { ...(taskFieldDrafts[task.id] || {}) },
      uploadedDocs: uploadedDocuments
        .filter((d) => d.status === "success")
        .map((d) => ({
          name: d.name,
          size: d.size,
          fileType: d.fileType,
          meta: d.meta,
          text: d.text.slice(0, 12000),
          included: d.included
        })),
      prompt: promptOutputEl.value,
      recommendedAi: recommendedAiId,
      selectedAi: ai.id,
      selectedAiName: ai.name,
      customAiUrl: customAiUrlEl.value.trim()
    };

    const history = loadHistory();
    history.unshift(record);
    saveHistoryList(history.slice(0, 50));
    return record;
  }

  saveHistoryBtnEl.addEventListener("click", () => {
    const saved = saveCurrentAssignmentToHistory(selectedAiId);
    if (saved) {
      saveHistoryBtnEl.textContent = "✓ Saved!";
      setTimeout(() => {
        saveHistoryBtnEl.textContent = "💾 Save to History";
      }, 1800);
    }
  });

  function renderHistoryList() {
    const history = loadHistory();
    const query = historySearchEl.value.trim().toLowerCase();
    const filtered = history.filter((item) => {
      if (!query) return true;
      const haystack = `${item.core.topic} ${item.core.course} ${item.taskLabel} ${item.selectedAiName}`.toLowerCase();
      return haystack.includes(query);
    });

    historyListEl.innerHTML = "";
    historyEmptyEl.hidden = filtered.length > 0;

    filtered.forEach((item) => {
      const card = document.createElement("div");
      card.className = "history-card";

      const info = document.createElement("div");
      info.className = "history-info";

      const h3 = document.createElement("h3");
      h3.textContent = item.core.topic || "Untitled Assignment";

      const badges = document.createElement("div");
      badges.className = "history-badges";

      const dateStr = new Date(item.createdAt).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      [
        `${item.taskIcon} ${item.taskLabel}`,
        item.core.course || null,
        item.core.academicLevel,
        item.uploadedDocs && item.uploadedDocs.length > 0
          ? `${item.uploadedDocs.length} doc(s)`
          : null,
        `AI: ${item.selectedAiName}`,
        dateStr
      ]
        .filter(Boolean)
        .forEach((txt) => {
          const b = document.createElement("span");
          b.className = "meta-badge";
          b.textContent = txt;
          badges.appendChild(b);
        });

      const snippet = document.createElement("p");
      snippet.className = "history-snippet";
      snippet.textContent = item.prompt.replace(/\s+/g, " ").trim();

      info.append(h3, badges, snippet);

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const reopenBtn = document.createElement("button");
      reopenBtn.type = "button";
      reopenBtn.className = "ghost-btn";
      reopenBtn.textContent = "Reopen";
      reopenBtn.addEventListener("click", () => reopenHistoryItem(item));

      const copyOldBtn = document.createElement("button");
      copyOldBtn.type = "button";
      copyOldBtn.className = "ghost-btn";
      copyOldBtn.textContent = "Copy Prompt";
      copyOldBtn.addEventListener("click", async () => {
        const ok = await copyTextToClipboard(item.prompt);
        if (ok) {
          copyOldBtn.textContent = "✓ Copied";
          setTimeout(() => {
            copyOldBtn.textContent = "Copy Prompt";
          }, 1600);
        }
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "ghost-btn danger-ghost";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => {
        const updated = loadHistory().filter((entry) => entry.id !== item.id);
        saveHistoryList(updated);
        renderHistoryList();
      });

      actions.append(reopenBtn, copyOldBtn, deleteBtn);
      card.append(info, actions);
      historyListEl.appendChild(card);
    });
  }

  function reopenHistoryItem(item) {
    activeTaskId = TASKS.some((t) => t.id === item.taskId) ? item.taskId : TASKS[0].id;
    taskFieldDrafts[activeTaskId] = { ...(item.taskFields || {}) };
    updateTaskButtonStates();
    renderTaskSpecificFields();

    // Populate core fields
    Object.entries(item.core || {}).forEach(([key, val]) => {
      const el = document.getElementById(`field-${key}`);
      if (el) el.value = val || "";
    });

    if (Array.isArray(item.uploadedDocs)) {
      uploadedDocuments = item.uploadedDocs.map((d, idx) => ({
        id: `doc-reopen-${idx}-${Date.now()}`,
        name: d.name,
        size: d.size || 0,
        fileType: d.fileType || "txt",
        status: "success",
        progress: 100,
        progressMsg: "Complete",
        meta: d.meta || "",
        text: d.text || "",
        included: d.included !== false,
        error: ""
      }));
    } else {
      uploadedDocuments = [];
    }
    renderUploadedFiles();
    renderExtractedPreviews();

    if (item.customAiUrl) customAiUrlEl.value = item.customAiUrl;
    recommendedAiId = item.recommendedAi || "chatgpt";
    selectedAiId = item.selectedAi || recommendedAiId;

    const payload = {
      taskId: activeTaskId,
      taskLabel: getActiveTask().label,
      taskIcon: getActiveTask().icon,
      core: getCoreFieldValues(),
      taskFields: { ...(taskFieldDrafts[activeTaskId] || {}) },
      includedDocs: getIncludedDocuments().map((d) => ({
        name: d.name,
        fileType: d.fileType,
        meta: d.meta,
        text: d.text.trim()
      }))
    };
    currentAnalysis = analyzeAssignment(payload);
    renderAnalysis(currentAnalysis);

    lastGeneratedPrompt = item.prompt;
    promptOutputEl.value = item.prompt;
    updatePromptCounts();
    refreshImproveChipStates();

    renderTeammateCards();
    selectAiTeammate(selectedAiId);

    resultsSectionEl.hidden = false;
    teammateSectionEl.hidden = false;
    handoverSectionEl.hidden = false;
    hasGenerated = true;
    hasHandedOver = false;
    updateProgressIndicator();

    switchView("workspace");
    resultsSectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  historySearchEl.addEventListener("input", renderHistoryList);

  clearHistoryBtnEl.addEventListener("click", () => {
    clearHistoryBtnEl.hidden = true;
    clearHistoryConfirmEl.hidden = false;
  });

  cancelClearHistoryBtnEl.addEventListener("click", () => {
    clearHistoryConfirmEl.hidden = true;
    clearHistoryBtnEl.hidden = false;
  });

  confirmClearHistoryBtnEl.addEventListener("click", () => {
    saveHistoryList([]);
    clearHistoryConfirmEl.hidden = true;
    clearHistoryBtnEl.hidden = false;
    renderHistoryList();
  });

  // Smart AI Handover
  function isValidHttpUrl(value) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (err) {
      return false;
    }
  }

  async function launchExternalAi(aiId) {
    const ai = AI_TEAMMATES.find((a) => a.id === aiId);
    if (!ai) return;

    selectAiTeammate(aiId);

    let targetUrl = ai.url;
    if (aiId === "other") {
      const entered = customAiUrlEl.value.trim();
      if (!isValidHttpUrl(entered)) {
        otherAiPanelEl.hidden = false;
        customAiErrorEl.hidden = false;
        customAiUrlEl.focus();
        return;
      }
      customAiErrorEl.hidden = true;
      targetUrl = entered;
    }

    const promptText = promptOutputEl.value.trim();
    if (!promptText) return;

    const copied = await copyTextToClipboard(promptText);
    saveCurrentAssignmentToHistory(aiId);

    let openedWindow = null;
    try {
      openedWindow = window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      openedWindow = null;
    }

    hasHandedOver = true;
    updateProgressIndicator();

    handoverBannerEl.hidden = false;
    handoverBannerTitleEl.textContent = copied
      ? `Copied prompt & prepared handover to ${ai.name}`
      : `Prepared handover to ${ai.name} (copy prompt manually if needed)`;
    handoverBannerTextEl.textContent = `1) Switch to the ${ai.name} tab (${targetUrl}). 2) Paste your prompt (Ctrl+V / Cmd+V) and press Send. 3) Return here anytime — your assignment details and prompt are saved in History.`;

    fallbackLaunchLinkEl.href = targetUrl;
    fallbackLaunchLinkEl.hidden = Boolean(openedWindow);
  }

  document.querySelectorAll("[data-launch-ai]").forEach((btn) => {
    btn.addEventListener("click", () => launchExternalAi(btn.dataset.launchAi));
  });

  // Form Submission, Fill Example, Clear
  assignmentFormEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = collectAndValidateForm();
    if (!payload) return;

    currentAnalysis = analyzeAssignment(payload);
    renderAnalysis(currentAnalysis);

    const generated = buildAssignmentPrompt(payload);
    lastGeneratedPrompt = generated;
    promptOutputEl.value = generated;
    updatePromptCounts();
    refreshImproveChipStates();

    const rec = recommendAiTeammate(payload);
    recommendedAiId = rec.id;
    selectedAiId = rec.id;
    recommendationReasonEl.textContent = rec.reason;

    renderTeammateCards();
    selectAiTeammate(selectedAiId);

    resultsSectionEl.hidden = false;
    teammateSectionEl.hidden = false;
    handoverSectionEl.hidden = false;
    handoverBannerEl.hidden = true;

    hasGenerated = true;
    hasHandedOver = false;
    updateProgressIndicator();

    resultsSectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  fillExampleBtnEl.addEventListener("click", () => {
    const task = getActiveTask();
    const ex = task.example || {};

    [
      "topic",
      "course",
      "instructions",
      "academicLevel",
      "outputStyle",
      "wordCount",
      "requiredFormat",
      "deadline",
      "lecturerInstructions",
      "additionalRequirements"
    ].forEach((key) => {
      const el = document.getElementById(`field-${key}`);
      const wrapper = assignmentFormEl.querySelector(`[data-field-name="${key}"]`);
      if (el && ex[key] !== undefined) el.value = ex[key];
      if (wrapper) wrapper.classList.remove("has-error");
    });

    task.fields.forEach((field) => {
      const el = document.getElementById(`field-${field.name}`);
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      if (el && ex[field.name] !== undefined) el.value = ex[field.name];
      if (wrapper) wrapper.classList.remove("has-error");
    });

    saveCurrentTaskDraft();
  });

  clearFieldsBtnEl.addEventListener("click", () => {
    const task = getActiveTask();
    [
      "topic",
      "course",
      "instructions",
      "wordCount",
      "requiredFormat",
      "deadline",
      "lecturerInstructions",
      "additionalRequirements"
    ].forEach((key) => {
      const el = document.getElementById(`field-${key}`);
      const wrapper = assignmentFormEl.querySelector(`[data-field-name="${key}"]`);
      if (el) el.value = "";
      if (wrapper) wrapper.classList.remove("has-error");
    });

    const levelEl = document.getElementById("field-academicLevel");
    const styleEl = document.getElementById("field-outputStyle");
    if (levelEl) levelEl.value = "Intermediate";
    if (styleEl) styleEl.value = "Detailed";

    task.fields.forEach((field) => {
      const el = document.getElementById(`field-${field.name}`);
      const wrapper = dynamicFieldsEl.querySelector(`[data-field-name="${field.name}"]`);
      if (el) el.value = field.defaultValue !== undefined ? field.defaultValue : "";
      if (wrapper) wrapper.classList.remove("has-error");
    });

    delete taskFieldDrafts[task.id];
    resultsSectionEl.hidden = true;
    teammateSectionEl.hidden = true;
    handoverSectionEl.hidden = true;
    handoverBannerEl.hidden = true;
    hasGenerated = false;
    hasHandedOver = false;
    updateProgressIndicator();
  });

  const topicInputEl = document.getElementById("field-topic");
  if (topicInputEl) {
    topicInputEl.addEventListener("input", () => {
      const wrapper = assignmentFormEl.querySelector('[data-field-name="topic"]');
      if (wrapper) wrapper.classList.remove("has-error");
    });
  }

  // Initialize App
  initTheme();
  renderTaskButtons();
  renderTaskSpecificFields();
  renderCompareView();
  updateHistoryBadge(loadHistory().length);
  updateProgressIndicator();
})();

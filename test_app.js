const fs = require("fs");
const path = require("path");
const vm = require("vm");
const zlib = require("zlib");
const assert = require("assert");

const htmlPath = path.join(__dirname, "index.html");
const cssPath = path.join(__dirname, "style.css");
const readerPath = path.join(__dirname, "document-reader.js");
const jsPath = path.join(__dirname, "script.js");
const html = fs.readFileSync(htmlPath, "utf8");
const css = fs.readFileSync(cssPath, "utf8");
const readerCode = fs.readFileSync(readerPath, "utf8");
const scriptCode = fs.readFileSync(jsPath, "utf8");

// 1. Static HTML, CSS & JS checks
assert(html.includes("<title>Student AI Task Manager</title>"), "Missing upgraded title tag");
assert(html.includes("<h1>Student AI Task Manager</h1>"), "Missing H1 title");
assert(html.includes('<link rel="stylesheet" href="style.css"'), "Missing link to style.css");
assert(html.includes('<script src="document-reader.js"></script>'), "Missing script tag for document-reader.js");
assert(html.includes('<script src="script.js"></script>'), "Missing script tag for script.js");
assert(html.includes('name="viewport"') && html.includes("width=device-width"), "Missing viewport meta");
assert(css.includes('[data-theme="dark"]'), "Missing dark mode CSS");
assert(css.includes("@media (max-width: 720px)"), "Missing tablet/mobile breakpoint");
assert(css.includes("@media (max-width: 480px)"), "Missing narrow mobile breakpoint");
assert(!/api\.openai\.com|generativelanguage\.googleapis\.com|api\.anthropic\.com/i.test(scriptCode), "Must not connect to paid AI APIs");

// 2. Lightweight DOM simulation
class MockClassList {
  constructor() {
    this.set = new Set();
  }
  add(...names) {
    names.forEach((n) => this.set.add(n));
  }
  remove(...names) {
    names.forEach((n) => this.set.delete(n));
  }
  toggle(name, force) {
    if (force === undefined) {
      if (this.set.has(name)) {
        this.set.delete(name);
        return false;
      }
      this.set.add(name);
      return true;
    }
    if (force) this.set.add(name);
    else this.set.delete(name);
    return Boolean(force);
  }
  contains(name) {
    return this.set.has(name);
  }
}

class MockElement {
  constructor(tagName = "div") {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.style = {};
    this.listeners = {};
    this.classList = new MockClassList();
    this._id = "";
    this._textContent = "";
    this.value = "";
    this.checked = false;
    this.required = false;
    this.hidden = false;
    this.href = "";
    this.focused = false;
  }
  set className(val) {
    this.classList.set = new Set(String(val).split(/\s+/).filter(Boolean));
  }
  get className() {
    return Array.from(this.classList.set).join(" ");
  }
  set id(val) {
    this._id = val;
    if (val) elementsById.set(val, this);
  }
  get id() {
    return this._id;
  }
  set textContent(val) {
    this._textContent = String(val);
  }
  get textContent() {
    if (this._textContent) return this._textContent;
    return this.children.map((c) => c.textContent).join("");
  }
  set innerHTML(val) {
    if (val === "") {
      this.children.forEach((c) => {
        if (c.id) elementsById.delete(c.id);
        c.querySelectorAll("*").forEach((desc) => {
          if (desc.id) elementsById.delete(desc.id);
        });
      });
      this.children = [];
      this._textContent = "";
    }
  }
  append(...nodes) {
    nodes.forEach((n) => this.children.push(n));
  }
  appendChild(node) {
    this.children.push(node);
    return node;
  }
  removeChild(node) {
    this.children = this.children.filter((c) => c !== node);
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
  }
  getAttribute(k) {
    return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
  }
  removeAttribute(k) {
    delete this.attributes[k];
  }
  addEventListener(type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  }
  dispatchEvent(type, extra = {}) {
    const evt = {
      type,
      preventDefault() {
        this.defaultPrevented = true;
      },
      ...extra
    };
    (this.listeners[type] || []).forEach((fn) => fn(evt));
    return evt;
  }
  click() {
    return this.dispatchEvent("click");
  }
  focus() {
    this.focused = true;
    activeFocus = this;
  }
  select() {}
  scrollIntoView() {}
  matchesSelector(selector) {
    if (selector === "*") return true;
    if (selector.startsWith(".")) return this.classList.contains(selector.slice(1));
    const attrMatch = selector.match(/^\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]$/);
    if (attrMatch) {
      const attr = attrMatch[1];
      const expected = attrMatch[2];
      if (attr.startsWith("data-")) {
        const camel = attr.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        if (!(camel in this.dataset)) return false;
        return expected === undefined ? true : this.dataset[camel] === expected;
      }
    }
    return false;
  }
  querySelectorAll(selector) {
    const results = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (child.matchesSelector(selector)) results.push(child);
        walk(child);
      }
    };
    walk(this);
    return results;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

const elementsById = new Map();
const rootTree = new MockElement("root");
let activeFocus = null;
let copiedClipboard = "";
const openedUrls = [];
const storage = {};

function makeEl(id, tag = "div", dataset = {}, classes = []) {
  const el = new MockElement(tag);
  el.id = id;
  Object.assign(el.dataset, dataset);
  classes.forEach((c) => el.classList.add(c));
  rootTree.appendChild(el);
  return el;
}

const docEl = new MockElement("html");
const bodyEl = new MockElement("body");

// Navigation & views
makeEl("nav-workspace", "button", { view: "workspace" }, ["nav-tab", "active"]);
makeEl("nav-teammates", "button", { view: "teammates" }, ["nav-tab"]);
makeEl("nav-history", "button", { view: "history" }, ["nav-tab"]);
makeEl("view-workspace", "section", {}, ["app-view", "active"]);
makeEl("view-teammates", "section", {}, ["app-view"]);
makeEl("view-history", "section", {}, ["app-view"]);
makeEl("guideToggle", "button");
makeEl("beginnerGuide", "aside").hidden = true;
makeEl("closeGuideBtn", "button");
makeEl("themeToggle", "button");
makeEl("themeIcon", "span");
makeEl("themeText", "span");
makeEl("historyCountBadge", "span");

// Progress steps
const progressSteps = makeEl("progressSteps", "div");
[1, 2, 3, 4].forEach((n) => {
  const s = new MockElement("div");
  s.classList.add("progress-step");
  s.dataset.step = String(n);
  progressSteps.appendChild(s);
});

// Builder & Core Fields
makeEl("taskGrid", "div");
makeEl("activeTaskHeading", "h3");
makeEl("taskSpecificSection", "div");
makeEl("dynamicFields", "div");
const assignmentForm = makeEl("assignmentForm", "form");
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
].forEach((name) => {
  const wrapper = new MockElement("div");
  wrapper.classList.add("field");
  wrapper.dataset.fieldName = name;
  const input = new MockElement(name === "academicLevel" || name === "outputStyle" ? "select" : "input");
  input.id = `field-${name}`;
  if (name === "academicLevel") input.value = "Intermediate";
  if (name === "outputStyle") input.value = "Detailed";
  wrapper.appendChild(input);
  assignmentForm.appendChild(wrapper);
});
makeEl("fillExampleBtn", "button");
makeEl("clearFieldsBtn", "button");

// Document Reader & Multi-File Upload DOM elements
makeEl("uploadDropzone", "div");
makeEl("fileInput", "input");
makeEl("uploadBulkActions", "div").hidden = true;
makeEl("uploadedSummaryBadge", "span");
makeEl("removeAllFilesBtn", "button");
makeEl("uploadedFilesList", "div").hidden = true;
makeEl("extractedPreviewSection", "div").hidden = true;
makeEl("includedDocsBadge", "span");
makeEl("extractedDocsContainer", "div");

// Results, analysis & prompt editor
makeEl("resultsSection", "section").hidden = true;
makeEl("analysisGrid", "div");
makeEl("promptOutput", "textarea");
makeEl("wordCountBadge", "span");
makeEl("charCountBadge", "span");
makeEl("copyBtn", "button");
makeEl("copyIcon", "span");
makeEl("copyText", "span");
makeEl("resetPromptBtn", "button");
makeEl("saveHistoryBtn", "button");
["reasoning", "selfcheck", "clarity", "sources"].forEach((key) => {
  makeEl(`improve-${key}`, "button", { improve: key }, ["chip-btn"]);
});

// Teammates & Handover
makeEl("teammateSection", "section").hidden = true;
makeEl("teammateGrid", "div");
makeEl("recommendationReason", "p");
makeEl("acceptRecommendedBtn", "button");
makeEl("openCompareBtn", "button");
makeEl("otherAiPanel", "div").hidden = true;
makeEl("customAiUrl", "input").value = "https://www.perplexity.ai/";
makeEl("customAiError", "span").hidden = true;
makeEl("preset-perplexity", "button", { presetUrl: "https://www.perplexity.ai/", presetName: "Perplexity" });

makeEl("handoverSection", "section").hidden = true;
makeEl("selectedAiBadge", "span");
makeEl("copyCompleteBtn", "button");
makeEl("handoverBanner", "div").hidden = true;
makeEl("handoverBannerTitle", "strong");
makeEl("handoverBannerText", "p");
makeEl("fallbackLaunchLink", "a").hidden = true;
makeEl("reCopyBtn", "button");
["chatgpt", "claude", "gemini", "grok", "other"].forEach((ai) => {
  makeEl(`launch-${ai}`, "button", { launchAi: ai }, ["ai-launch-btn"]);
});

// Compare & History
makeEl("compareGrid", "div");
makeEl("compareTableBody", "tbody");
makeEl("historyList", "div");
makeEl("historyEmpty", "div");
makeEl("historySearch", "input");
makeEl("clearHistoryBtn", "button");
makeEl("clearHistoryConfirm", "div").hidden = true;
makeEl("confirmClearHistoryBtn", "button");
makeEl("cancelClearHistoryBtn", "button");

const context = {
  document: {
    documentElement: docEl,
    body: bodyEl,
    getElementById: (id) => elementsById.get(id) || null,
    createElement: (tag) => new MockElement(tag),
    querySelectorAll: (sel) => rootTree.querySelectorAll(sel),
    execCommand: (cmd) => {
      if (cmd === "copy") {
        const helper = bodyEl.children[bodyEl.children.length - 1];
        copiedClipboard = helper ? helper.value : "";
        return true;
      }
      return false;
    }
  },
  window: {
    matchMedia: () => ({ matches: false }),
    open: (url) => {
      openedUrls.push(url);
      return { closed: false };
    },
    pdfjsLib: {
      GlobalWorkerOptions: {},
      getDocument: () => ({
        promise: Promise.resolve({
          numPages: 2,
          getPage: async (n) => ({
            getTextContent: async () => ({
              items:
                n === 1
                  ? [
                      { str: "Week 1: Introduction to AI Ethics", transform: [1, 0, 0, 1, 0, 700], hasEOL: true },
                      { str: "Read Chapter 1 before Tuesday seminar.", transform: [1, 0, 0, 1, 0, 680], hasEOL: true }
                    ]
                  : [{ str: "Week 2: Algorithmic Fairness", transform: [1, 0, 0, 1, 0, 700], hasEOL: true }]
            })
          })
        })
      })
    }
  },
  navigator: {
    clipboard: {
      writeText: async (txt) => {
        copiedClipboard = txt;
      }
    }
  },
  localStorage: {
    getItem: (k) => (k in storage ? storage[k] : null),
    setItem: (k, v) => {
      storage[k] = String(v);
    }
  },
  require,
  TextDecoder,
  TextEncoder,
  URL,
  setTimeout,
  clearTimeout
};

context.window.DocumentReader = undefined;
vm.runInNewContext(readerCode, context);
vm.runInNewContext(scriptCode, context);

(async () => {
  // Test 1: 6 existing categories + Custom assignment rendered
  const taskGrid = elementsById.get("taskGrid");
  assert.strictEqual(taskGrid.children.length, 7, "Expected 6 existing categories + custom assignment");

  // Test 2: Dark mode toggle & persistence
  const themeToggle = elementsById.get("themeToggle");
  themeToggle.click();
  assert.strictEqual(docEl.getAttribute("data-theme"), "dark");
  assert.strictEqual(storage["student-ai-task-manager-theme"], "dark");
  themeToggle.click();
  assert.strictEqual(docEl.getAttribute("data-theme"), null);

  // Test 3: Required field validation
  assignmentForm.dispatchEvent("submit");
  assert(elementsById.get("resultsSection").hidden, "Should block submission when topic is empty");
  assert(activeFocus && activeFocus.id === "field-topic", "Topic field should receive focus");

  // Test 4: Generate assignment across all 7 categories, check local analysis, recommendations & prompt
  const fillExampleBtn = elementsById.get("fillExampleBtn");
  const promptOutput = elementsById.get("promptOutput");
  const analysisGrid = elementsById.get("analysisGrid");
  const recommendationReason = elementsById.get("recommendationReason");

  for (let i = 0; i < taskGrid.children.length; i++) {
    taskGrid.children[i].click();
    fillExampleBtn.click();
    assignmentForm.dispatchEvent("submit");

    assert(!elementsById.get("resultsSection").hidden, `Results hidden on task ${i}`);
    assert(!elementsById.get("teammateSection").hidden, `Teammates hidden on task ${i}`);
    assert(!elementsById.get("handoverSection").hidden, `Handover hidden on task ${i}`);
    assert.strictEqual(analysisGrid.children.length, 6, "Expected 6 local analysis blocks");
    assert(promptOutput.value.length > 200, `Prompt too short on task ${i}`);
    assert(recommendationReason.textContent.includes("Rule match:"), "Missing transparent rule explanation");
  }

  // Test 5: Prompt editing + improvement templates + reset
  const basePrompt = promptOutput.value;
  elementsById.get("improve-reasoning").click();
  elementsById.get("improve-reasoning").click(); // idempotency check
  const matches = promptOutput.value.match(/### Reasoning & Transparency/g) || [];
  assert.strictEqual(matches.length, 1, "Improvement block must not duplicate");
  promptOutput.value += "\nCustom student note.";
  elementsById.get("resetPromptBtn").click();
  assert.strictEqual(promptOutput.value, basePrompt, "Reset should restore generated prompt");

  // Test 6: Smart AI Handover across all 5 launch buttons (ChatGPT, Claude, Gemini, Grok, Other AI)
  const expectedUrls = {
    chatgpt: "https://chatgpt.com/",
    claude: "https://claude.ai/",
    gemini: "https://gemini.google.com/",
    grok: "https://grok.com/",
    other: "https://www.perplexity.ai/"
  };
  // Verify every static getElementById in script.js exists in index.html
  const staticIds = new Set();
  const idRegex = /document\.getElementById\("([a-zA-Z0-9_-]+)"\)/g;
  let m;
  while ((m = idRegex.exec(scriptCode)) !== null) {
    staticIds.add(m[1]);
  }
  staticIds.forEach((id) => {
    assert(
      html.includes(`id="${id}"`),
      `index.html is missing id="${id}" referenced in script.js`
    );
  });

  for (const [aiKey, url] of Object.entries(expectedUrls)) {
    copiedClipboard = "";
    elementsById.get(`launch-${aiKey}`).click();
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(copiedClipboard, promptOutput.value, `Clipboard mismatch on launch-${aiKey}`);
    assert.strictEqual(openedUrls[openedUrls.length - 1], url, `Opened wrong URL for ${aiKey}`);
    assert(!elementsById.get("handoverBanner").hidden, "Handover confirmation banner should be visible");
  }

  // Test 7: Invalid custom URL validation for Other AI
  elementsById.get("customAiUrl").value = "not-a-valid-url";
  elementsById.get("launch-other").click();
  await new Promise((r) => setTimeout(r, 10));
  assert(!elementsById.get("customAiError").hidden, "Invalid custom URL should show error");
  elementsById.get("customAiUrl").value = "https://copilot.microsoft.com/";

  // Test 8: History view (saved items, search, reopen, copy, delete, clear all)
  elementsById.get("nav-history").click();
  const historyList = elementsById.get("historyList");
  assert.strictEqual(historyList.children.length, 5, "Expected 5 saved handover records in history");

  // Reopen first item after clearing workspace
  elementsById.get("clearFieldsBtn").click();
  assert(elementsById.get("resultsSection").hidden, "Clear should reset workspace");
  historyList.children[0].children[1].children[0].click(); // Reopen button
  assert(!elementsById.get("resultsSection").hidden, "Reopen should restore results");

  // Delete one item
  elementsById.get("nav-history").click();
  historyList.children[0].children[1].children[2].click(); // Delete button
  assert.strictEqual(historyList.children.length, 4, "Delete should remove one item");

  // Clear all history
  elementsById.get("clearHistoryBtn").click();
  elementsById.get("confirmClearHistoryBtn").click();
  assert.strictEqual(historyList.children.length, 0, "Confirm clear should empty history");
  assert(!elementsById.get("historyEmpty").hidden, "Empty state should show when history cleared");

  // Test 9: Document Reader & Multi-File Upload (.txt, .docx, .pptx, .pdf)
  function buildZipBuffer(entriesObj) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, contentStr] of Object.entries(entriesObj)) {
      const nameBuf = Buffer.from(name, "utf8");
      const rawBuf = Buffer.from(contentStr, "utf8");
      const compBuf = zlib.deflateRawSync(rawBuf);

      const localHeader = Buffer.alloc(30);
      localHeader.writeUInt32LE(0x04034b50, 0);
      localHeader.writeUInt16LE(20, 4);
      localHeader.writeUInt16LE(0, 6);
      localHeader.writeUInt16LE(8, 8); // DEFLATE
      localHeader.writeUInt32LE(compBuf.length, 18);
      localHeader.writeUInt32LE(rawBuf.length, 22);
      localHeader.writeUInt16LE(nameBuf.length, 26);
      localHeader.writeUInt16LE(0, 28);

      const localEntry = Buffer.concat([localHeader, nameBuf, compBuf]);
      localParts.push(localEntry);

      const centralHeader = Buffer.alloc(46);
      centralHeader.writeUInt32LE(0x02014b50, 0);
      centralHeader.writeUInt16LE(20, 4);
      centralHeader.writeUInt16LE(20, 6);
      centralHeader.writeUInt16LE(0, 8);
      centralHeader.writeUInt16LE(8, 10);
      centralHeader.writeUInt32LE(compBuf.length, 20);
      centralHeader.writeUInt32LE(rawBuf.length, 24);
      centralHeader.writeUInt16LE(nameBuf.length, 28);
      centralHeader.writeUInt16LE(0, 30);
      centralHeader.writeUInt16LE(0, 32);
      centralHeader.writeUInt32LE(offset, 42);

      centralParts.push(Buffer.concat([centralHeader, nameBuf]));
      offset += localEntry.length;
    }

    const centralDir = Buffer.concat(centralParts);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(Object.keys(entriesObj).length, 8);
    eocd.writeUInt16LE(Object.keys(entriesObj).length, 10);
    eocd.writeUInt32LE(centralDir.length, 12);
    eocd.writeUInt32LE(offset, 16);

    return Buffer.concat([...localParts, centralDir, eocd]);
  }

  function makeMockFile(name, type, bufOrStr) {
    const buf = typeof bufOrStr === "string" ? Buffer.from(bufOrStr, "utf8") : bufOrStr;
    return {
      name,
      type,
      size: buf.length,
      async text() {
        return buf.toString("utf8");
      },
      async arrayBuffer() {
        return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      }
    };
  }

  const docxZip = buildZipBuffer({
    "word/document.xml": `<?xml version="1.0" encoding="UTF-8"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Course Syllabus</w:t></w:r></w:p>
          <w:p><w:r><w:t>Module 1 covers Neural Networks and Backpropagation.</w:t></w:r></w:p>
          <w:p><w:pPr><w:numPr/></w:pPr><w:r><w:t>Weekly lab quizzes due Fridays.</w:t></w:r></w:p>
        </w:body>
      </w:document>`
  });

  const pptxZip = buildZipBuffer({
    "ppt/presentation.xml": `<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId1"/></p:sldIdLst></p:presentation>`,
    "ppt/_rels/presentation.xml.rels": `<Relationships><Relationship Id="rId1" Target="slides/slide2.xml"/><Relationship Id="rId2" Target="slides/slide1.xml"/></Relationships>`,
    "ppt/slides/slide1.xml": `<p:sld><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Lecture 1: Sorting</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:txBody><a:p><a:r><a:t>Merge sort runs in O(n log n).</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`,
    "ppt/slides/slide2.xml": `<p:sld><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Lecture 2: Graphs</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:txBody><a:p><a:r><a:t>BFS uses a queue.</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
  });

  const mockTxt = makeMockFile("notes.txt", "text/plain", "Key takeaway: Always verify edge cases.");
  const mockDocx = makeMockFile("syllabus.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", docxZip);
  const mockPptx = makeMockFile("slides.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", pptxZip);
  const mockPdf = makeMockFile("ethics_reading.pdf", "application/pdf", Buffer.from("%PDF-1.4 mock"));
  const mockBad = makeMockFile("image.png", "image/png", Buffer.from("png"));

  elementsById.get("nav-workspace").click();
  elementsById.get("uploadDropzone").dispatchEvent("drop", {
    dataTransfer: { files: [mockTxt, mockDocx, mockPptx, mockPdf, mockBad] }
  });
  await new Promise((r) => setTimeout(r, 40));

  const uploadedList = elementsById.get("uploadedFilesList");
  const previewContainer = elementsById.get("extractedDocsContainer");
  assert.strictEqual(uploadedList.children.length, 5, "Expected 5 file status cards");
  assert.strictEqual(previewContainer.children.length, 4, "Expected 4 extracted document previews (1 unsupported error)");
  assert(uploadedList.children[4].classList.contains("is-error"), "Unsupported file should show error state");

  // Check structure preservation in DOCX, PPTX, PDF previews
  const docxPreviewTextarea = previewContainer.children[1].children[1];
  const pptxPreviewTextarea = previewContainer.children[2].children[1];
  const pdfPreviewTextarea = previewContainer.children[3].children[1];
  assert(docxPreviewTextarea.value.includes("# Course Syllabus"), "DOCX heading should be preserved");
  assert(pptxPreviewTextarea.value.includes("=== Slide 1: Lecture 1: Sorting ==="), "PPTX slide 1 title should be preserved");
  assert(pptxPreviewTextarea.value.includes("=== Slide 2: Lecture 2: Graphs ==="), "PPTX slide 2 order should be preserved");
  assert(pdfPreviewTextarea.value.includes("--- Page 1 ---"), "PDF page marker should be preserved");

  // Edit extracted text and exclude notes.txt from the final prompt
  pdfPreviewTextarea.value += "\nStudent review note: focus on fairness metrics.";
  pdfPreviewTextarea.dispatchEvent("input");
  const txtIncludeCheckbox = previewContainer.children[0].children[0].children[1].children[0];
  txtIncludeCheckbox.checked = false;
  txtIncludeCheckbox.dispatchEvent("change");

  // Connect uploaded syllabus/article to Study plan without re-typing topics
  taskGrid.children[2].click(); // Study plan
  elementsById.get("clearFieldsBtn").click();
  elementsById.get("field-topic").value = "AI Ethics & Algorithms Study Plan";
  documentGet("field-timeframe").value = "7 days, 2 hours/day";
  assignmentForm.dispatchEvent("submit");

  assert(!elementsById.get("resultsSection").hidden, "Study plan should generate using uploaded docs without manual topics");
  assert(promptOutput.value.includes("## 4. Uploaded Reference Documents"), "Prompt must include Uploaded Reference Documents section");
  assert(promptOutput.value.includes("Student review note: focus on fairness metrics."), "Edited extracted text must appear in final prompt");
  assert(!promptOutput.value.includes("Key takeaway: Always verify edge cases."), "Excluded document must not appear in final prompt");

  // Remove one individual file, then remove all files
  const firstRemoveBtn = uploadedList.children[0].children[1].children[1];
  firstRemoveBtn.click();
  assert.strictEqual(uploadedList.children.length, 4, "Removing individual file should leave 4");
  elementsById.get("removeAllFilesBtn").click();
  assert.strictEqual(uploadedList.children.length, 0, "Remove All Files should clear all uploaded files");
  assert(elementsById.get("extractedPreviewSection").hidden, "Preview section should hide when all files are removed");

  function documentGet(id) {
    return elementsById.get(id);
  }

  console.log(
    "ALL_UPGRADE_CHECKS_PASSED: 7 task categories, DocumentReader (.pdf/.docx/.pptx/.txt), multi-file upload/preview/include-exclude/remove, local analysis, prompt edit/improve/reset, 5 AI teammates & handover links, clipboard, history CRUD, validation, and dark mode verified."
  );
})();

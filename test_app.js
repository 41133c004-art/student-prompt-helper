const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const htmlPath = path.join(__dirname, "index.html");
const cssPath = path.join(__dirname, "style.css");
const jsPath = path.join(__dirname, "script.js");
const html = fs.readFileSync(htmlPath, "utf8");
const css = fs.readFileSync(cssPath, "utf8");
const scriptCode = fs.readFileSync(jsPath, "utf8");

// 1. Static HTML, CSS & JS link checks
assert(html.includes("<title>Student Prompt Helper</title>"), "Missing title tag");
assert(html.includes("<h1>Student Prompt Helper</h1>"), "Missing H1 title");
assert(
  html.includes("Get better AI prompts for your university work"),
  "Missing subtitle"
);
assert(
  html.includes('name="viewport"') && html.includes("width=device-width"),
  "Missing responsive viewport meta tag"
);
assert(
  html.includes('<link rel="stylesheet" href="style.css"'),
  "Missing link to style.css"
);
assert(
  html.includes('<script src="script.js"></script>'),
  "Missing script tag for script.js"
);
assert(css.includes('[data-theme="dark"]'), "Missing dark mode CSS in style.css");
assert(!/<style>/i.test(html), "Inline <style> should be moved to style.css");
assert(!/<script>[\s\S]*\S[\s\S]*<\/script>/i.test(html), "Inline <script> code should be moved to script.js");

// 2. Lightweight DOM simulation to execute the real app script
class MockClassList {
  constructor(el) {
    this.el = el;
    this.set = new Set();
  }
  add(...names) {
    names.forEach((n) => this.set.add(n));
  }
  remove(...names) {
    names.forEach((n) => this.set.delete(n));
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
    this.classList = new MockClassList(this);
    this._className = "";
    this._id = "";
    this._textContent = "";
    this.value = "";
    this.required = false;
    this.type = "";
    this.name = "";
    this.placeholder = "";
    this.focused = false;
    this.scrolled = false;
  }
  set className(val) {
    this._className = val;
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
    return Object.prototype.hasOwnProperty.call(this.attributes, k)
      ? this.attributes[k]
      : null;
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
  scrollIntoView() {
    this.scrolled = true;
  }
  querySelectorAll(selector) {
    const results = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (selector === "*") results.push(child);
        else if (selector.startsWith(".") && child.classList.contains(selector.slice(1))) {
          results.push(child);
        }
        walk(child);
      }
    };
    walk(this);
    return results;
  }
  querySelector(selector) {
    const m = selector.match(/^\[data-field-name="([^"]+)"\]$/);
    if (m) {
      const target = m[1];
      return this.children.find((c) => c.dataset.fieldName === target) || null;
    }
    return null;
  }
}

const elementsById = new Map();
let activeFocus = null;
let copiedClipboard = "";
const storage = {};

function makeEl(id, tag = "div") {
  const el = new MockElement(tag);
  el.id = id;
  return el;
}

const docEl = new MockElement("html");
const bodyEl = new MockElement("body");

makeEl("taskGrid", "div");
makeEl("activeTaskTitle", "span");
makeEl("dynamicFields", "div");
makeEl("promptForm", "form");
makeEl("outputCard", "section");
makeEl("promptOutput", "pre");
makeEl("wordCountBadge", "span");
makeEl("copyBtn", "button");
makeEl("copyIcon", "span");
makeEl("copyText", "span");
makeEl("fillExampleBtn", "button");
makeEl("clearFieldsBtn", "button");
makeEl("themeToggle", "button");
makeEl("themeIcon", "span");
makeEl("themeText", "span");

const context = {
  document: {
    documentElement: docEl,
    body: bodyEl,
    getElementById: (id) => elementsById.get(id) || null,
    createElement: (tag) => new MockElement(tag),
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
    matchMedia: () => ({ matches: false })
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
  setTimeout,
  clearTimeout
};

vm.runInNewContext(scriptCode, context);

// 3. Verify rendered tasks
const taskGrid = elementsById.get("taskGrid");
const expectedLabels = [
  "Write an essay outline",
  "Explain this code",
  "Create a study plan",
  "Write a professional email to a professor",
  "Summarize a long article",
  "Generate practice questions"
];
assert.strictEqual(taskGrid.children.length, 6, "Expected 6 task buttons");
expectedLabels.forEach((label, idx) => {
  const btn = taskGrid.children[idx];
  assert(btn.textContent.includes(label), `Missing task button: ${label}`);
});

// 4. Verify dark mode toggle
const themeToggle = elementsById.get("themeToggle");
assert.strictEqual(docEl.getAttribute("data-theme"), null);
themeToggle.click();
assert.strictEqual(docEl.getAttribute("data-theme"), "dark");
assert.strictEqual(storage["student-prompt-helper-theme"], "dark");
assert.strictEqual(themeToggle.getAttribute("aria-pressed"), "true");
themeToggle.click();
assert.strictEqual(docEl.getAttribute("data-theme"), null);
assert.strictEqual(storage["student-prompt-helper-theme"], "light");

// 5. Verify validation blocks empty submit
const promptForm = elementsById.get("promptForm");
const outputCard = elementsById.get("outputCard");
promptForm.dispatchEvent("submit");
assert(!outputCard.classList.contains("visible"), "Output should stay hidden when required field is empty");
assert(activeFocus && activeFocus.id === "field-topic", "First invalid field should be focused");

// 6. Verify all 6 tasks: switch, fill example, generate, copy, clear
(async () => {
  const fillExampleBtn = elementsById.get("fillExampleBtn");
  const clearFieldsBtn = elementsById.get("clearFieldsBtn");
  const promptOutput = elementsById.get("promptOutput");
  const wordCountBadge = elementsById.get("wordCountBadge");
  const copyBtn = elementsById.get("copyBtn");
  const copyText = elementsById.get("copyText");

  for (let i = 0; i < taskGrid.children.length; i++) {
    const btn = taskGrid.children[i];
    btn.click();
    assert.strictEqual(btn.getAttribute("aria-pressed"), "true");

    fillExampleBtn.click();
    promptForm.dispatchEvent("submit");

    assert(outputCard.classList.contains("visible"), `Output not visible for task ${i}`);
    const out = promptOutput.textContent;
    assert(out.length > 150, `Generated prompt too short for task ${i}`);
    assert(/\d+ words/.test(wordCountBadge.textContent), "Word count badge missing");

    await copyBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(copiedClipboard, out, `Clipboard mismatch on task ${i}`);
    assert.strictEqual(copyText.textContent, "Copied!");

    clearFieldsBtn.click();
    assert(!outputCard.classList.contains("visible"), `Output should hide on clear for task ${i}`);
  }

  console.log("ALL_CHECKS_PASSED: 6 tasks, theme toggle, validation, prompt generation, copy, and clear verified.");
})();

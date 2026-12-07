(function (global) {
  "use strict";

  const SUPPORTED_EXTENSIONS = ["pdf", "docx", "pptx", "txt"];
  const PDFJS_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  function getFileExtension(filename) {
    const parts = String(filename || "").toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() : "";
  }

  function detectFileType(file) {
    const ext = getFileExtension(file && file.name);
    if (SUPPORTED_EXTENSIONS.includes(ext)) return ext;

    const mime = String((file && file.type) || "").toLowerCase();
    if (mime === "application/pdf") return "pdf";
    if (mime.includes("wordprocessingml")) return "docx";
    if (mime.includes("presentationml")) return "pptx";
    if (mime.startsWith("text/plain")) return "txt";
    return null;
  }

  function formatFileSize(bytes) {
    const size = Number(bytes) || 0;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  function readUint16LE(bytes, offset) {
    return bytes[offset] | (bytes[offset + 1] << 8);
  }

  function readUint32LE(bytes, offset) {
    return (
      (bytes[offset] |
        (bytes[offset + 1] << 8) |
        (bytes[offset + 2] << 16) |
        (bytes[offset + 3] << 24)) >>>
      0
    );
  }

  async function runDecompressionStream(format, compressed) {
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    const writePromise = writer.write(compressed).then(() => writer.close());
    const readPromise = new Response(ds.readable).arrayBuffer();
    const [, buffer] = await Promise.all([writePromise, readPromise]);
    return new Uint8Array(buffer);
  }

  async function inflateBytes(compressed, method) {
    if (method === 0) {
      return compressed;
    }
    if (method !== 8) {
      throw new Error(`Unsupported ZIP compression method (${method}).`);
    }

    if (typeof DecompressionStream === "function" && typeof Response === "function") {
      return runDecompressionStream("deflate-raw", compressed);
    }

    if (typeof require === "function") {
      const zlib = require("zlib");
      return new Uint8Array(zlib.inflateRawSync(compressed));
    }

    throw new Error("Your browser does not support built-in deflate decompression.");
  }

  async function inflateZlibStream(compressed) {
    if (typeof DecompressionStream === "function" && typeof Response === "function") {
      return runDecompressionStream("deflate", compressed);
    }

    if (typeof require === "function") {
      const zlib = require("zlib");
      return new Uint8Array(zlib.inflateSync(compressed));
    }

    throw new Error("Deflate stream decompression is unavailable.");
  }

  /**
   * Minimal pure-JS ZIP archive reader for DOCX and PPTX files.
   * Supports STORED (0) and DEFLATE (8) entries.
   */
  async function readZipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder("utf-8");

    // Locate End of Central Directory (PK\x05\x06)
    const minOffset = Math.max(0, bytes.length - 65557);
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (
        bytes[i] === 0x50 &&
        bytes[i + 1] === 0x4b &&
        bytes[i + 2] === 0x05 &&
        bytes[i + 3] === 0x06
      ) {
        eocdOffset = i;
        break;
      }
    }

    if (eocdOffset === -1) {
      throw new Error("File does not appear to be a valid Office Open XML (.docx/.pptx) archive.");
    }

    const totalEntries = readUint16LE(bytes, eocdOffset + 10);
    const cdOffset = readUint32LE(bytes, eocdOffset + 16);
    const entries = new Map();

    let ptr = cdOffset;
    for (let idx = 0; idx < totalEntries && ptr + 46 <= bytes.length; idx++) {
      if (
        bytes[ptr] !== 0x50 ||
        bytes[ptr + 1] !== 0x4b ||
        bytes[ptr + 2] !== 0x01 ||
        bytes[ptr + 3] !== 0x02
      ) {
        break;
      }

      const flags = readUint16LE(bytes, ptr + 8);
      const method = readUint16LE(bytes, ptr + 10);
      const compressedSize = readUint32LE(bytes, ptr + 20);
      const fileNameLen = readUint16LE(bytes, ptr + 28);
      const extraLen = readUint16LE(bytes, ptr + 30);
      const commentLen = readUint16LE(bytes, ptr + 32);
      const localHeaderOffset = readUint32LE(bytes, ptr + 42);

      const fileName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + fileNameLen));
      ptr += 46 + fileNameLen + extraLen + commentLen;

      if (fileName.endsWith("/")) continue;
      if ((flags & 1) !== 0) {
        throw new Error("Encrypted or password-protected Office files cannot be read.");
      }

      if (
        localHeaderOffset + 30 > bytes.length ||
        bytes[localHeaderOffset] !== 0x50 ||
        bytes[localHeaderOffset + 1] !== 0x4b ||
        bytes[localHeaderOffset + 2] !== 0x03 ||
        bytes[localHeaderOffset + 3] !== 0x04
      ) {
        continue;
      }

      const localNameLen = readUint16LE(bytes, localHeaderOffset + 26);
      const localExtraLen = readUint16LE(bytes, localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const dataEnd = dataStart + compressedSize;
      if (dataEnd > bytes.length) continue;

      const compressedSlice = bytes.subarray(dataStart, dataEnd);
      entries.set(fileName, {
        method,
        compressedSlice,
        async getText() {
          const out = await inflateBytes(this.compressedSlice, this.method);
          return decoder.decode(out);
        }
      });
    }

    return entries;
  }

  function decodeXmlEntities(str) {
    return String(str)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }

  function extractParagraphRunsFallback(xmlBlock) {
    const replaced = xmlBlock
      .replace(/<w:tab[^>]*\/>/g, "\t")
      .replace(/<w:br[^>]*\/>/g, "\n")
      .replace(/<a:br[^>]*\/>/g, "\n");
    const texts = [];
    const tagRegex = /<(?:w|a):t(?:\s[^>]*)?>([\s\S]*?)<\/(?:w|a):t>/g;
    let m;
    while ((m = tagRegex.exec(replaced)) !== null) {
      texts.push(decodeXmlEntities(m[1]));
    }
    return texts.join("");
  }

  function parseDocxXml(xmlString) {
    const lines = [];

    if (typeof DOMParser !== "undefined") {
      const doc = new DOMParser().parseFromString(xmlString, "application/xml");
      const body = doc.getElementsByTagName("w:body")[0] || doc.documentElement;

      const readParagraph = (pNode) => {
        const pStyleEl = pNode.getElementsByTagName("w:pStyle")[0];
        const styleVal = pStyleEl ? pStyleEl.getAttribute("w:val") || "" : "";
        const isList = pNode.getElementsByTagName("w:numPr").length > 0;

        let text = "";
        const walkRuns = (node) => {
          for (let i = 0; i < node.childNodes.length; i++) {
            const child = node.childNodes[i];
            if (child.nodeType !== 1) continue;
            const name = child.nodeName;
            if (name === "w:t" || name === "w:delText") {
              text += child.textContent || "";
            } else if (name === "w:tab") {
              text += "\t";
            } else if (name === "w:br" || name === "w:cr") {
              text += "\n";
            } else {
              walkRuns(child);
            }
          }
        };
        walkRuns(pNode);

        const trimmed = text.trim();
        if (!trimmed) return "";

        if (/^Title$/i.test(styleVal)) return `# ${trimmed}`;
        if (/^Subtitle$/i.test(styleVal)) return `## ${trimmed}`;
        const hMatch = styleVal.match(/^Heading([1-6])$/i);
        if (hMatch) {
          const level = Math.min(4, Number(hMatch[1]));
          return `${"#".repeat(level)} ${trimmed}`;
        }
        if (isList) return `- ${trimmed}`;
        return trimmed;
      };

      const walkBody = (container) => {
        for (let i = 0; i < container.childNodes.length; i++) {
          const child = container.childNodes[i];
          if (child.nodeType !== 1) continue;
          if (child.nodeName === "w:p") {
            const line = readParagraph(child);
            if (line) lines.push(line);
          } else if (child.nodeName === "w:tbl") {
            const rows = child.getElementsByTagName("w:tr");
            for (let r = 0; r < rows.length; r++) {
              const cells = rows[r].getElementsByTagName("w:tc");
              const rowValues = [];
              for (let c = 0; c < cells.length; c++) {
                const paras = cells[c].getElementsByTagName("w:p");
                const cellParts = [];
                for (let p = 0; p < paras.length; p++) {
                  const val = readParagraph(paras[p]);
                  if (val) cellParts.push(val);
                }
                rowValues.push(cellParts.join(" "));
              }
              if (rowValues.some(Boolean)) {
                lines.push(rowValues.join(" | "));
              }
            }
          } else {
            walkBody(child);
          }
        }
      };

      walkBody(body);
      return lines.join("\n\n").trim();
    }

    // Fallback XML extraction for environments without DOMParser (e.g., Node tests)
    const pRegex = /<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g;
    let m;
    while ((m = pRegex.exec(xmlString)) !== null) {
      const inner = m[1];
      const text = extractParagraphRunsFallback(inner).trim();
      if (!text) continue;

      const styleMatch = inner.match(/<w:pStyle[^>]*w:val="([^"]+)"/);
      const styleVal = styleMatch ? styleMatch[1] : "";
      const isList = /<w:numPr[\s>]/.test(inner);

      if (/^Title$/i.test(styleVal)) lines.push(`# ${text}`);
      else if (/^Heading([1-6])$/i.test(styleVal)) {
        const level = Math.min(4, Number(styleVal.match(/^Heading([1-6])$/i)[1]));
        lines.push(`${"#".repeat(level)} ${text}`);
      } else if (isList) {
        lines.push(`- ${text}`);
      } else {
        lines.push(text);
      }
    }

    return lines.join("\n\n").trim();
  }

  function parseSlideXml(xmlString) {
    let title = "";
    const bodyLines = [];

    if (typeof DOMParser !== "undefined") {
      const doc = new DOMParser().parseFromString(xmlString, "application/xml");
      const shapes = doc.getElementsByTagName("p:sp");

      for (let i = 0; i < shapes.length; i++) {
        const sp = shapes[i];
        const ph = sp.getElementsByTagName("p:ph")[0];
        const phType = ph ? (ph.getAttribute("type") || "").toLowerCase() : "";
        const isTitleShape = phType === "title" || phType === "ctrtitle";

        const paragraphs = sp.getElementsByTagName("a:p");
        const shapeLines = [];
        for (let p = 0; p < paragraphs.length; p++) {
          const para = paragraphs[p];
          const pPr = para.getElementsByTagName("a:pPr")[0];
          const lvl = pPr && pPr.getAttribute("lvl") ? Number(pPr.getAttribute("lvl")) : 0;

          let text = "";
          const runs = para.getElementsByTagName("a:t");
          for (let r = 0; r < runs.length; r++) {
            text += runs[r].textContent || "";
          }
          const trimmed = text.trim();
          if (!trimmed) continue;

          if (!isTitleShape && (lvl > 0 || !pPr || pPr.getElementsByTagName("a:buNone").length === 0)) {
            shapeLines.push(`${"  ".repeat(lvl)}- ${trimmed}`);
          } else {
            shapeLines.push(trimmed);
          }
        }

        if (shapeLines.length > 0) {
          if (isTitleShape && !title) {
            title = shapeLines.join(" ");
          } else {
            bodyLines.push(...shapeLines);
          }
        }
      }

      // Extract any table text on the slide
      const tables = doc.getElementsByTagName("a:tbl");
      for (let t = 0; t < tables.length; t++) {
        const rows = tables[t].getElementsByTagName("a:tr");
        for (let r = 0; r < rows.length; r++) {
          const cells = rows[r].getElementsByTagName("a:tc");
          const rowText = [];
          for (let c = 0; c < cells.length; c++) {
            const ts = cells[c].getElementsByTagName("a:t");
            let cellStr = "";
            for (let k = 0; k < ts.length; k++) cellStr += ts[k].textContent || "";
            rowText.push(cellStr.trim());
          }
          if (rowText.some(Boolean)) bodyLines.push(rowText.join(" | "));
        }
      }

      return { title, body: bodyLines.join("\n") };
    }

    // Fallback XML extraction for Node.js environments
    const spRegex = /<p:sp(?:\s[^>]*)?>([\s\S]*?)<\/p:sp>/g;
    let spMatch;
    while ((spMatch = spRegex.exec(xmlString)) !== null) {
      const spXml = spMatch[1];
      const phMatch = spXml.match(/<p:ph[^>]*type="([^"]+)"/);
      const phType = phMatch ? phMatch[1].toLowerCase() : "";
      const isTitle = phType === "title" || phType === "ctrtitle";

      const pRegex = /<a:p(?:\s[^>]*)?>([\s\S]*?)<\/a:p>/g;
      let pMatch;
      const lines = [];
      while ((pMatch = pRegex.exec(spXml)) !== null) {
        const t = extractParagraphRunsFallback(pMatch[1]).trim();
        if (t) lines.push(isTitle ? t : `- ${t}`);
      }
      if (lines.length > 0) {
        if (isTitle && !title) title = lines.join(" ");
        else bodyLines.push(...lines);
      }
    }

    return { title, body: bodyLines.join("\n") };
  }

  function resolvePptxSlideOrder(entries, presentationXml, relsXml) {
    const fallbackSlides = Array.from(entries.keys())
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = Number(a.match(/slide(\d+)\.xml/i)[1]);
        const numB = Number(b.match(/slide(\d+)\.xml/i)[1]);
        return numA - numB;
      });

    if (!presentationXml || !relsXml) return fallbackSlides;

    const relMap = new Map();
    const relRegex = /<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g;
    let rm;
    while ((rm = relRegex.exec(relsXml)) !== null) {
      let target = rm[2].replace(/^\/+/, "");
      if (!target.startsWith("ppt/")) target = `ppt/${target}`;
      relMap.set(rm[1], target);
    }

    const ordered = [];
    const sldIdRegex = /<p:sldId[^>]*r:id="([^"]+)"/g;
    let sm;
    while ((sm = sldIdRegex.exec(presentationXml)) !== null) {
      const path = relMap.get(sm[1]);
      if (path && entries.has(path)) ordered.push(path);
    }

    return ordered.length > 0 ? ordered : fallbackSlides;
  }

  async function extractDocx(arrayBuffer, onProgress) {
    if (onProgress) onProgress(25, "Unpacking Word archive...");
    const entries = await readZipEntries(arrayBuffer);
    const mainDoc = entries.get("word/document.xml");
    if (!mainDoc) {
      throw new Error("Could not find word/document.xml inside this .docx file.");
    }

    if (onProgress) onProgress(70, "Reading paragraphs and headings...");
    const xml = await mainDoc.getText();
    const text = parseDocxXml(xml);
    if (!text) {
      throw new Error("No readable text was found in this Word document.");
    }

    if (onProgress) onProgress(100, "Complete");
    return {
      text,
      meta: "DOCX structure preserved"
    };
  }

  async function extractPptx(arrayBuffer, onProgress) {
    if (onProgress) onProgress(20, "Unpacking PowerPoint archive...");
    const entries = await readZipEntries(arrayBuffer);

    const presEntry = entries.get("ppt/presentation.xml");
    const relsEntry = entries.get("ppt/_rels/presentation.xml.rels");
    const presXml = presEntry ? await presEntry.getText() : "";
    const relsXml = relsEntry ? await relsEntry.getText() : "";

    const slidePaths = resolvePptxSlideOrder(entries, presXml, relsXml);
    if (slidePaths.length === 0) {
      throw new Error("No slides found inside this .pptx presentation.");
    }

    const slideSections = [];
    for (let i = 0; i < slidePaths.length; i++) {
      const pct = Math.round(25 + ((i + 1) / slidePaths.length) * 70);
      if (onProgress) onProgress(pct, `Reading slide ${i + 1} of ${slidePaths.length}...`);

      const slidePath = slidePaths[i];
      const slideXml = await entries.get(slidePath).getText();
      const parsed = parseSlideXml(slideXml);

      const header = parsed.title
        ? `=== Slide ${i + 1}: ${parsed.title} ===`
        : `=== Slide ${i + 1} ===`;

      const numMatch = slidePath.match(/slide(\d+)\.xml/i);
      let notesText = "";
      if (numMatch) {
        const notesEntry = entries.get(`ppt/notesSlides/notesSlide${numMatch[1]}.xml`);
        if (notesEntry) {
          const notesXml = await notesEntry.getText();
          const noteLines = [];
          const tRegex = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g;
          let tm;
          while ((tm = tRegex.exec(notesXml)) !== null) {
            const val = decodeXmlEntities(tm[1]).trim();
            if (val && val !== numMatch[1]) noteLines.push(val);
          }
          if (noteLines.length > 0) {
            notesText = `\n[Speaker Notes] ${noteLines.join(" ")}`;
          }
        }
      }

      const content = [header, parsed.body, notesText].filter(Boolean).join("\n");
      slideSections.push(content);
    }

    const fullText = slideSections.join("\n\n").trim();
    if (!fullText) {
      throw new Error("No readable text found on the slides in this presentation.");
    }

    if (onProgress) onProgress(100, "Complete");
    return {
      text: fullText,
      meta: `${slidePaths.length} ${slidePaths.length === 1 ? "slide" : "slides"}`
    };
  }

  function decodePdfLiteralString(raw) {
    return raw
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
  }

  function extractTextOperatorsFromPdfStream(streamStr) {
    const out = [];
    const btRegex = /BT([\s\S]*?)ET/g;
    let btMatch;
    while ((btMatch = btRegex.exec(streamStr)) !== null) {
      const block = btMatch[1];
      const lineParts = [];

      // Match literal strings in (...) Tj or [...] TJ
      const opRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")|\[([\s\S]*?)\]\s*TJ/g;
      let opMatch;
      while ((opMatch = opRegex.exec(block)) !== null) {
        if (opMatch[1] !== undefined) {
          lineParts.push(decodePdfLiteralString(opMatch[1]));
        } else if (opMatch[2] !== undefined) {
          const arrayParts = [];
          const innerStrRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
          let im;
          while ((im = innerStrRegex.exec(opMatch[2])) !== null) {
            arrayParts.push(decodePdfLiteralString(im[1]));
          }
          if (arrayParts.length > 0) lineParts.push(arrayParts.join(""));
        }
      }

      const joined = lineParts.join(" ").replace(/\s+/g, " ").trim();
      if (joined) out.push(joined);
    }
    return out.join("\n");
  }

  async function extractPdfFallback(arrayBuffer, onProgress) {
    if (onProgress) onProgress(35, "Scanning PDF streams locally...");
    const bytes = new Uint8Array(arrayBuffer);
    const latin1 = new TextDecoder("latin1").decode(bytes);

    if (/\/Encrypt\b/.test(latin1)) {
      throw new Error("This PDF is encrypted or password-protected and cannot be read.");
    }

    const pagesText = [];
    const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\n?endstream/g;
    let m;
    while ((m = streamRegex.exec(latin1)) !== null) {
      const dict = m[1];
      const streamStart = m.index + m[0].indexOf("stream") + 6;
      let dataOffset = streamStart;
      if (bytes[dataOffset] === 0x0d && bytes[dataOffset + 1] === 0x0a) dataOffset += 2;
      else if (bytes[dataOffset] === 0x0a) dataOffset += 1;

      const endOffset = m.index + m[0].lastIndexOf("endstream");
      let dataEnd = endOffset;
      if (bytes[dataEnd - 1] === 0x0a) dataEnd--;
      if (bytes[dataEnd - 1] === 0x0d) dataEnd--;
      if (dataEnd <= dataOffset) continue;

      let decodedStr = "";
      const slice = bytes.subarray(dataOffset, dataEnd);
      if (/\/FlateDecode\b/.test(dict)) {
        try {
          const inflated = await inflateZlibStream(slice);
          decodedStr = new TextDecoder("latin1").decode(inflated);
        } catch (err) {
          continue;
        }
      } else {
        decodedStr = new TextDecoder("latin1").decode(slice);
      }

      if (decodedStr.includes("BT") && decodedStr.includes("ET")) {
        const extracted = extractTextOperatorsFromPdfStream(decodedStr);
        if (extracted) pagesText.push(extracted);
      }
    }

    const combined = pagesText.join("\n\n").trim();
    if (!combined) {
      throw new Error(
        "Could not extract text from this PDF offline (it may use compressed font maps or scanned images). Connect online for full PDF.js extraction or paste text manually."
      );
    }

    if (onProgress) onProgress(100, "Complete");
    return {
      text: combined,
      meta: "PDF (local stream reader)"
    };
  }

  function rebuildPdfPageText(items) {
    if (!Array.isArray(items) || items.length === 0) return "";
    const lines = [];
    let currentLine = "";
    let lastY = null;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const str = item.str || "";
      const y = item.transform && item.transform.length >= 6 ? item.transform[5] : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        if (currentLine && str && !currentLine.endsWith(" ") && !str.startsWith(" ")) {
          currentLine += " ";
        }
        currentLine += str;
      }

      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = "";
        lastY = null;
      } else if (y !== null) {
        lastY = y;
      }
    }

    if (currentLine.trim()) lines.push(currentLine.trim());
    return lines.join("\n").trim();
  }

  async function extractPdf(arrayBuffer, onProgress) {
    const pdfjs = global.pdfjsLib;
    if (!pdfjs || typeof pdfjs.getDocument !== "function") {
      return extractPdfFallback(arrayBuffer, onProgress);
    }

    if (onProgress) onProgress(15, "Loading PDF document...");

    const isFileProtocol =
      typeof global.location !== "undefined" && global.location.protocol === "file:";
    if (pdfjs.GlobalWorkerOptions && !isFileProtocol) {
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    }

    let pdfDoc;
    try {
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer),
        disableWorker: isFileProtocol
      });
      pdfDoc = await loadingTask.promise;
    } catch (err) {
      // Retry without worker in case CDN worker is blocked
      try {
        const retryTask = pdfjs.getDocument({
          data: new Uint8Array(arrayBuffer),
          disableWorker: true
        });
        pdfDoc = await retryTask.promise;
      } catch (retryErr) {
        if (retryErr && /password/i.test(String(retryErr.message || ""))) {
          throw new Error("This PDF is password-protected and cannot be opened.");
        }
        return extractPdfFallback(arrayBuffer, onProgress);
      }
    }

    const totalPages = pdfDoc.numPages || 0;
    if (totalPages === 0) {
      throw new Error("This PDF contains 0 pages.");
    }

    const pageTexts = [];
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const pct = Math.round(20 + (pageNum / totalPages) * 75);
      if (onProgress) onProgress(pct, `Extracting page ${pageNum} of ${totalPages}...`);

      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = rebuildPdfPageText(textContent.items);
      if (pageText) {
        pageTexts.push(`--- Page ${pageNum} ---\n${pageText}`);
      }
    }

    const fullText = pageTexts.join("\n\n").trim();
    if (!fullText) {
      throw new Error(
        "No selectable text found in this PDF (it may be a scanned image PDF). Try an OCR tool or paste key notes manually."
      );
    }

    if (onProgress) onProgress(100, "Complete");
    return {
      text: fullText,
      meta: `${totalPages} ${totalPages === 1 ? "page" : "pages"}`
    };
  }

  async function extractTxt(file, onProgress) {
    if (onProgress) onProgress(40, "Reading text file...");
    let raw;
    if (typeof file.text === "function") {
      raw = await file.text();
    } else if (file.arrayBuffer) {
      const buf = await file.arrayBuffer();
      raw = new TextDecoder("utf-8").decode(buf);
    } else {
      throw new Error("Unable to read text file in this environment.");
    }

    const normalized = String(raw).replace(/\r\n?/g, "\n").trim();
    if (!normalized) {
      throw new Error("This text file is empty.");
    }

    if (onProgress) onProgress(100, "Complete");
    return {
      text: normalized,
      meta: `${normalized.split("\n").length} lines`
    };
  }

  async function extractFile(file, onProgress) {
    const fileType = detectFileType(file);
    if (!fileType) {
      throw new Error(
        `Unsupported file type "${file && file.name}". Supported formats: .pdf, .docx, .pptx, .txt.`
      );
    }

    if (fileType === "txt") {
      const res = await extractTxt(file, onProgress);
      return { fileType, ...res };
    }

    const buffer = await file.arrayBuffer();
    if (fileType === "docx") {
      const res = await extractDocx(buffer, onProgress);
      return { fileType, ...res };
    }
    if (fileType === "pptx") {
      const res = await extractPptx(buffer, onProgress);
      return { fileType, ...res };
    }
    if (fileType === "pdf") {
      const res = await extractPdf(buffer, onProgress);
      return { fileType, ...res };
    }

    throw new Error(`Unsupported file type: ${fileType}`);
  }

  const api = {
    SUPPORTED_EXTENSIONS,
    detectFileType,
    formatFileSize,
    readZipEntries,
    parseDocxXml,
    parseSlideXml,
    extractDocx,
    extractPptx,
    extractPdf,
    extractTxt,
    extractFile
  };

  global.DocumentReader = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

/**
 * GFM + KaTeX + Mermaid render pipeline (CDN ESM; no build step).
 */

import { marked } from "https://esm.sh/marked@15.0.12";
import markedKatex from "https://esm.sh/marked-katex-extension@5.1.5";
import DOMPurify from "https://esm.sh/dompurify@3.2.6";
import mermaid from "https://esm.sh/mermaid@11.6.0";

let mermaidReady = false;
let renderSeq = 0;

function prefersDark() {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

marked.use(
  markedKatex({
    throwOnError: false,
    nonStandard: true,
  })
);

marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang, escaped }) {
      const language = (lang || "").trim().split(/\s+/)[0] || "";
      if (language.toLowerCase() === "mermaid") {
        const body = escaped ? text : escapeHtml(text);
        return `<pre class="mermaid">${body}</pre>\n`;
      }
      const cls = language
        ? ` class="language-${escapeHtml(language)}"`
        : "";
      const body = escaped ? text : escapeHtml(text);
      return `<pre><code${cls}>${body}</code></pre>\n`;
    },
  },
});

async function ensureMermaid() {
  if (mermaidReady) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: prefersDark() ? "dark" : "default",
    });
    return;
  }
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: prefersDark() ? "dark" : "default",
  });
  mermaidReady = true;
}

/**
 * Render Markdown into `root` (replaces children).
 * @param {string} source
 * @param {HTMLElement} root
 */
export async function renderMarkdown(source, root) {
  const seq = ++renderSeq;
  const raw = marked.parse(source ?? "", { async: false });
  const html = DOMPurify.sanitize(String(raw), {
    USE_PROFILES: { html: true },
    ADD_TAGS: ["foreignObject"],
    ADD_ATTR: ["target"],
  });
  if (seq !== renderSeq) return;
  root.innerHTML = html;

  const nodes = root.querySelectorAll("pre.mermaid");
  if (!nodes.length) return;

  await ensureMermaid();
  if (seq !== renderSeq) return;

  try {
    await mermaid.run({ nodes: [...nodes] });
  } catch (err) {
    for (const node of nodes) {
      if (node.querySelector("svg")) continue;
      const msg = document.createElement("div");
      msg.className = "mermaid-error";
      msg.textContent =
        "Mermaid 無法繪製：\n" +
        (err instanceof Error ? err.message : String(err));
      node.replaceWith(msg);
    }
  }
}

export const SAMPLE_MARKDOWN = `# Markdown 預覽

GitHub Flavored Markdown、**Mermaid**、與數學公式（KaTeX）。

## GFM

| 項目 | 說明 |
| --- | --- |
| 任務清單 | - [x] 打勾 |
| 刪除線 | ~~舊稿~~ |
| 自動連結 | https://samkuo.me/playgrounds/ |

\`\`\`js
console.log("fenced code");
\`\`\`

> 掛成工具後，可檢視工作沙盒裡的 \`.md\`。

## Mermaid

\`\`\`mermaid
flowchart LR
  A[工作沙盒 .md] --> B[Markdown 預覽]
  B --> C[GFM / Mermaid / Math]
\`\`\`

## 數學

行內：$E = mc^2$

區塊：

$$
\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}
$$
`;

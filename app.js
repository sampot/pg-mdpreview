/** Markdown preview Tool SAM — standalone paste or env.TOOL mount. */

import { SAMPLE_MARKDOWN, renderMarkdown } from "./markdown.js";

const pathLabel = document.getElementById("path-label");
const modeLabel = document.getElementById("mode-label");
const statusEl = document.getElementById("status");
const editor = document.getElementById("editor");
const preview = document.getElementById("preview");
const btnSave = document.getElementById("btn-save");
const btnReload = document.getElementById("btn-reload");
const btnClose = document.getElementById("btn-close");
const btnSample = document.getElementById("btn-sample");
const panelPreview = document.getElementById("panel-preview");
const panelSource = document.getElementById("panel-source");
const tabs = document.querySelectorAll(".tab");

/** @type {"standalone" | "tool"} */
let session = "standalone";
let focusPath = "";
let mode = "read";
let contentHash = "";
let dirty = false;
let renderTimer = 0;

function setStatus(text, isError = false) {
  statusEl.textContent = text || "";
  statusEl.classList.toggle("error", Boolean(isError));
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || res.statusText || "請求失敗");
    err.code = data.code;
    throw err;
  }
  return data;
}

function syncChrome() {
  pathLabel.textContent =
    session === "tool" ? focusPath || "—" : "本機試寫";
  modeLabel.textContent =
    session === "tool" ? mode || "" : "standalone";
  const writable = session === "tool" && mode === "readwrite";
  editor.readOnly = session === "tool" && !writable;
  btnSave.hidden = session !== "tool";
  btnClose.hidden = session !== "tool";
  btnSample.hidden = session === "tool";
  btnSave.disabled = !writable || !dirty || !focusPath;
}

function setTab(name) {
  for (const tab of tabs) {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  }
  panelPreview.hidden = name !== "preview";
  panelSource.hidden = name !== "source";
}

async function refreshPreview() {
  setStatus("渲染中…");
  try {
    await renderMarkdown(editor.value, preview);
    setStatus(
      session === "tool"
        ? mode === "readwrite"
          ? dirty
            ? "未儲存"
            : "可編輯 · 已預覽"
          : "唯讀 · 已預覽"
        : "已預覽（GFM · Mermaid · KaTeX）"
    );
  } catch (e) {
    setStatus(e instanceof Error ? e.message : String(e), true);
  }
}

function schedulePreview() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(() => {
    void refreshPreview();
  }, 180);
}

async function loadGrantAndFile() {
  setStatus("載入授權…");
  const grant = await api("/api/tool/grant");
  session = "tool";
  mode = grant.mode || "read";
  focusPath =
    grant.focusPath ||
    (Array.isArray(grant.paths) && grant.paths[0]) ||
    "";
  syncChrome();
  if (!focusPath) {
    editor.value = "";
    preview.innerHTML = "";
    setStatus("沒有 focusPath；請在遊樂場指定授權路徑後重新掛載", true);
    return;
  }
  setStatus("載入檔案…");
  const file = await api(
    "/api/tool/file?" + new URLSearchParams({ path: focusPath })
  );
  editor.value = file.content ?? "";
  contentHash = file.hash || "";
  dirty = false;
  syncChrome();
  setTab("preview");
  await refreshPreview();
}

async function save() {
  if (session !== "tool" || !focusPath || mode !== "readwrite") return;
  setStatus("儲存中…");
  btnSave.disabled = true;
  try {
    const body = {
      path: focusPath,
      content: editor.value,
    };
    if (contentHash) body.expectedHash = contentHash;
    const result = await api("/api/tool/file", {
      method: "PUT",
      body: JSON.stringify(body),
    });
    contentHash = result.hash || "";
    dirty = false;
    syncChrome();
    setStatus("已儲存");
  } catch (e) {
    setStatus(e instanceof Error ? e.message : String(e), true);
    syncChrome();
  }
}

function bootStandalone(seed = SAMPLE_MARKDOWN) {
  session = "standalone";
  focusPath = "";
  mode = "readwrite";
  contentHash = "";
  dirty = false;
  editor.value = seed;
  syncChrome();
  setTab("preview");
  void refreshPreview();
}

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    setTab(tab.dataset.tab || "preview");
  });
}

editor.addEventListener("input", () => {
  if (session === "tool" && mode !== "readwrite") return;
  if (session === "tool") {
    dirty = true;
    syncChrome();
  }
  schedulePreview();
});

btnReload.addEventListener("click", () => {
  if (session === "tool") {
    void loadGrantAndFile().catch((e) =>
      setStatus(e instanceof Error ? e.message : String(e), true)
    );
  } else {
    void refreshPreview();
  }
});

btnSave.addEventListener("click", () => {
  void save();
});

btnClose.addEventListener("click", () => {
  void api("/api/tool/close", {
    method: "POST",
    body: JSON.stringify({ dirty }),
  })
    .then(() => setStatus("已請求關閉"))
    .catch((e) =>
      setStatus(e instanceof Error ? e.message : String(e), true)
    );
});

btnSample.addEventListener("click", () => {
  bootStandalone(SAMPLE_MARKDOWN);
});

void loadGrantAndFile().catch((e) => {
  const code = e && typeof e === "object" && "code" in e ? String(e.code) : "";
  const msg = e instanceof Error ? e.message : String(e);
  const standaloneHint =
    code === "tool_inactive" ||
    code === "not_found" ||
    /env\.TOOL|工具|Not Found|404/i.test(msg);
  bootStandalone();
  if (standaloneHint) {
    setStatus("standalone：可貼上 Markdown；掛成工具後可開工作沙盒的 .md");
    return;
  }
  setStatus(
    msg + "（已改本機試寫；要用工具請從遊樂場「用沙盒開啟」掛載）",
    true
  );
});

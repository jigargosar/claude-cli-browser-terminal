// File references in Claude's replies, e.g. `web/main.js:83`, become links. A click peeks at the lines, a double click
// opens the file at that line in the editor. Tab reaches them, Enter peeks. The server resolves, reads and opens them
// (server.mjs, /refs/*). The page never navigates. A span wraps each reference before its node is on the page, so no
// text node on the page is replaced later and the comments' ranges survive (views/last.js). Resolving only adds
// attributes.
import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import { unifiedMergeView } from "@codemirror/merge";
import { Compartment, EditorSelection, EditorState, RangeSetBuilder, Text } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import { Decoration, EditorView, lineNumbers } from "@codemirror/view";
import { inView } from "./views/hints.js";

// A path with an extension, with an optional drive, ./ or ~/ start, then an optional line or range: `:83`, `:83-90`,
// `#L83`, `#L83-L90`. Not inside a longer word or a URL.
const REF =
  /(?<![\w@/\\.:-])((?:[A-Za-z]:[\\/]|\.{1,2}[\\/]|~[\\/])?(?:[\w@.-]+[\\/])*[\w@-][\w@.-]*\.[A-Za-z]\w{0,7})(?:(?::|#L)(\d+)(?:-L?(\d+))?)?(?![\w/\\])/g;

const reply = document.getElementById("reply");

const setRef = (span, [, path, line, end]) => {
  span.dataset.ref = path;
  if (line) span.dataset.line = line;
  if (end) span.dataset.end = end;
};

// Wraps every reference in root's prose and inline code. Code blocks and web links stay as they are.
export const linkify = (root) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest("pre, a, .file-ref") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  for (const text of texts) {
    const matches = [...text.data.matchAll(REF)];
    if (!matches.length) continue;
    const parts = [];
    let at = 0;
    for (const m of matches) {
      parts.push(text.data.slice(at, m.index));
      const span = document.createElement("span");
      span.className = "file-ref";
      span.textContent = m[0];
      setRef(span, m);
      parts.push(span);
      at = m.index + m[0].length;
    }
    parts.push(text.data.slice(at));
    text.replaceWith(...parts);
  }
  // Markdown links to files (markdown.js) carry the whole href: split it into path and line.
  for (const span of root.querySelectorAll(".file-ref:not([data-line])")) {
    const m = [...span.dataset.ref.matchAll(REF)][0];
    if (m) setRef(span, m);
  }
  return resolve(root);
};

// The server's answer for each reference as written: { path }, { outside, path }, { outside } or null.
const resolveRefs = async (refs) => {
  const res = await fetch("/refs/resolve", { method: "POST", body: JSON.stringify({ refs }) });
  if (!res.ok) throw new Error(`/refs/resolve: ${res.status} ${await res.text()}`);
  return (await res.json()).resolved;
};

// Only references the server finds turn into links. A path outside the project folder shows red, so a change outside
// the project stands out. It peeks and opens like any other, when the file exists. A link is a Tab stop.
const resolve = async (root) => {
  const spans = [...root.querySelectorAll(".file-ref:not(.ok):not(.outside)")];
  if (!spans.length) return;
  const refs = [...new Set(spans.map((s) => s.dataset.ref))];
  const resolved = await resolveRefs(refs);
  const byRef = new Map(refs.map((r, i) => [r, resolved[i]]));
  for (const span of spans) {
    const found = byRef.get(span.dataset.ref);
    if (found?.outside) span.classList.add("outside");
    if (found?.path) {
      span.dataset.path = found.path;
      span.classList.add("ok");
      span.tabIndex = 0;
    }
  }
};

// A link, in the reply or in the peek, as the file and lines it names. No line is 0.
const refOf = (link) => ({
  path: link.dataset.path,
  line: Number(link.dataset.line) || 0,
  end: Number(link.dataset.end) || 0,
});

const label = ({ path, line, end }) => (line ? `${path}:${line}${end ? `-${end}` : ""}` : path);

// A reference as written in a file, read from the file's folder, the way a markdown link reads. Drive, root and home
// paths read the same from anywhere.
const besides = (dir, ref) => {
  if (!dir || /^(?:[A-Za-z]:|[\\/~])/.test(ref)) return ref;
  const fromRoot = dir.startsWith("/");
  const joined = decodeURIComponent(new URL(ref, `file://${fromRoot ? "" : "/"}${dir}/`).pathname);
  return fromRoot ? joined : joined.slice(1);
};

// The peek: the whole file in a read-only CodeMirror view, wrapped, scrolled to the referenced lines, which are marked.
// It covers the terminal pane, so it is always in the same place and the reply stays readable beside it. A click on a
// reference opens it. A click outside, or Esc, closes it. A double click on a reference opens the file in the editor.
// Its own references are links too: a click shows that file in the peek. A double click on any line opens the editor
// there.
const peek = document.createElement("div");
peek.className = "ref-peek";
peek.hidden = true;
peek.innerHTML = '<div class="ref-peek-head"></div><div class="ref-peek-body"></div>';
document.getElementById("terminal-pane").append(peek);
const peekHead = peek.querySelector(".ref-peek-head");
const peekBody = peek.querySelector(".ref-peek-body");
// What the peek shows, or is loading: the ref, and the reply link it was opened from, so a second click closes it.
let shown = null;
let view = null;
const links = new Compartment();

const markedLine = Decoration.line({ class: "cm-ref-line" });
const markLines = (doc, line, end) => {
  const marks = new RangeSetBuilder();
  for (let n = line; n <= end; n++) marks.add(doc.line(n).from, doc.line(n).from, markedLine);
  return EditorView.decorations.of(marks.finish());
};

const closePeek = () => {
  peek.hidden = true;
  shown = null;
  view?.destroy();
  view = null;
};

// Every reference in the file that the server finds becomes a link, read from the file's folder first.
const linkPeek = async (at, text) => {
  const found = [...text.matchAll(REF)];
  if (!found.length) return;
  const dir = at.ref.path.split("/").slice(0, -1).join("/");
  const written = [...new Set(found.map((m) => m[1]))];
  const resolved = await resolveRefs(written.flatMap((ref) => [besides(dir, ref), ref]));
  if (shown !== at) return;
  const byRef = new Map(written.map((ref, i) => [ref, resolved[2 * i]?.path ?? resolved[2 * i + 1]?.path]));
  const marks = new RangeSetBuilder();
  for (const m of found) {
    const [whole, ref, line, end] = m;
    const path = byRef.get(ref);
    if (!path) continue;
    const attributes = { "data-path": path, ...(line && { "data-line": line }), ...(end && { "data-end": end }) };
    marks.add(m.index, m.index + whole.length, Decoration.mark({ class: "file-ref ok", attributes }));
  }
  view.dispatch({ effects: links.reconfigure(EditorView.decorations.of(marks.finish())) });
};

// The old file stays on view until the new one is ready, so the terminal never shows in between.
const openPeek = async (ref, owner = null) => {
  const at = (shown = { ref, owner });
  const res = await fetch(`/refs/file?path=${encodeURIComponent(ref.path)}`);
  if (!res.ok) throw new Error(`${ref.path}: ${res.status} ${await res.text()}`);
  const file = await res.json();
  const language = await LanguageDescription.matchFilename(languages, ref.path.split("/").pop())?.load();
  // Another click may have come in while the file loaded.
  if (shown !== at) return;
  // Git can hand back LF where the disk has CRLF. Only real changes may show.
  const text = file.text.replaceAll("\r\n", "\n");
  const original = file.head?.replaceAll("\r\n", "\n");
  const changed = original != null && original !== text;
  const doc = Text.of(text.split("\n"));
  const line = Math.min(ref.line, doc.lines);
  const end = Math.min(Math.max(ref.end || line, line), doc.lines);
  peekHead.textContent = `${label(ref)}${changed ? " · uncommitted changes" : ""} · L labels links · double click a line to open it in the editor · Esc closes`;
  view?.destroy();
  // Shown before the view is made, so the view measures real sizes and its first scroll lands right.
  peek.hidden = false;
  view = new EditorView({
    parent: peekBody,
    // The whole referenced range sits in the middle. A range taller than the view starts at its top, since the
    // range's head is its first line.
    scrollTo: line
      ? EditorView.scrollIntoView(EditorSelection.range(doc.line(end).to, doc.line(line).from), { y: "center" })
      : undefined,
    state: EditorState.create({
      doc,
      extensions: [
        EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.lineWrapping,
        lineNumbers(),
        oneDark,
        language ?? [],
        line ? markLines(doc, line, end) : [],
        links.of([]),
        // Off until the diff is readable: a heavily changed file shows as one wall of green. Task in
        // docs/tasks/002-file-refs.md.
        // changed ? unifiedMergeView({ original, mergeControls: false }) : [],
      ],
    }),
  });
  return linkPeek(at, text);
};

const openInEditor = async ({ path, line }) => {
  const res = await fetch("/refs/open", { method: "POST", body: JSON.stringify({ path, line }) });
  if (!res.ok) throw new Error(await res.text());
};

// A reply link toggles the peek. A peek link shows its file in the peek.
export const follow = (link) => {
  if (!reply.contains(link)) return openPeek(refOf(link));
  if (shown?.owner === link) return closePeek();
  return openPeek(refOf(link), link);
};

// Link labels (views/hints.js, started in views/comments.js): the links in view, in the reply and in the peek.
export const linksInView = () =>
  [...document.querySelectorAll("#reply .file-ref.ok, .ref-peek .file-ref.ok")].filter((link) =>
    inView(link, link.closest("#reply, .cm-scroller")),
  );

// A click follows a link once the double-click window has passed, so a double click only opens the editor.
const DOUBLE_CLICK_MS = 250;
let pendingClick = null;
const onClick = (event) => {
  const link = event.target.closest(".file-ref.ok");
  // A drag that ends on a reference selects text. Only a plain click follows it.
  if (!link || event.detail !== 1 || !getSelection().isCollapsed) return;
  clearTimeout(pendingClick);
  pendingClick = setTimeout(() => follow(link), DOUBLE_CLICK_MS);
};
reply.addEventListener("click", onClick);
peekBody.addEventListener("click", onClick);
reply.addEventListener("dblclick", (event) => {
  const link = event.target.closest(".file-ref.ok");
  if (!link) return;
  clearTimeout(pendingClick);
  // A double click selects the word under it.
  getSelection().removeAllRanges();
  closePeek();
  return openInEditor(refOf(link));
});
// In the peek, a double click on a link opens the linked file. On any other line, it opens that line of the shown
// file. The peek stays open.
peekBody.addEventListener("dblclick", (event) => {
  clearTimeout(pendingClick);
  getSelection().removeAllRanges();
  const link = event.target.closest(".file-ref.ok");
  if (link) return openInEditor(refOf(link));
  const line = view.state.doc.lineAt(view.posAtCoords({ x: event.clientX, y: event.clientY }, false)).number;
  return openInEditor({ path: shown.ref.path, line });
});
// Enter on a reply link that has the focus, e.g. by Tab, follows it as a click does.
reply.addEventListener("keydown", (event) => {
  const link = event.target.closest(".file-ref.ok");
  if (!link || event.key !== "Enter" || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  return follow(link);
});
document.addEventListener("mousedown", (event) => {
  if (peek.hidden || peek.contains(event.target) || event.target.closest(".file-ref.ok")) return;
  closePeek();
});
// An Esc that a mode already took, e.g. the labels or the phrase grid, leaves the peek open.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.defaultPrevented && !peek.hidden) closePeek();
});

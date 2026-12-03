// View "comments": select reply text, comment on it, repeat, then send all comments to claude as one message.
// Approved mockup: docs/mockups/comments.html. Highlights use the CSS Custom Highlight API, so the reply's DOM is never
// changed. Every turn keeps its page (views/last.js), so comments live on every page and a new turn clears none.
// Send sends the comments of all pages as one message. Spec: docs/tasks/004-comment-send-safety.md.
import { computePosition, offset, flip, shift, inline } from "@floating-ui/dom";
import { createElement } from "lucide";
import { sentenceAt, sentencesIn } from "../sentence.js";
import { PHRASES } from "../phrases.js";
import { edit, follow, linksInView } from "../refs.js";
import * as settings from "../settings.js";
import * as hints from "./hints.js";

const pane = document.getElementById("reply-pane");
const reply = document.getElementById("reply");
const pick = document.getElementById("comment-pick");
const box = document.getElementById("comment-box");
const input = box.querySelector("textarea");
const submit = document.getElementById("comment-submit");
const pill = document.getElementById("turn-pending");

// A comment's state. unsent: written or edited, not sent yet. sending: sent, not yet seen in the transcript. sent: seen
// in a prompt (confirmSent). turn: its page's turn, as data-turn names it (views/last.js). In the order written.
/** @type {{range: Range, text: string, comment: string, state: "unsent" | "sending" | "sent", turn: string}[]} */
const comments = [];
// One highlight per state (base.css).
const looks = { unsent: new Highlight(), sending: new Highlight(), sent: new Highlight() };
CSS.highlights.set("comment", looks.unsent);
CSS.highlights.set("comment-sending", looks.sending);
CSS.highlights.set("comment-sent", looks.sent);
// What Send sends: every comment not yet seen in the transcript, from all pages.
const pending = () => comments.filter((c) => c.state !== "sent");
// The page a node is on, or null, e.g. for the empty note.
const pageOf = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement).closest("[data-turn]");
const turnOf = (range) => pageOf(range.startContainer).dataset.turn;
const add = (range, comment) => comments.push({ range, text: range.toString(), comment, state: "unsent", turn: turnOf(range) });
// The turns, from views/last.js. Set by init.
let turns = { open: () => null, ids: () => [], go: () => {} };
// Shows the pick (see `current`). The browser selection can't: the comment box takes it when it gets the focus.
const picked = new Highlight();
CSS.highlights.set("picked", picked);

// Floating UI anchor: the box of the range under the mouse, at the mouse's x, read once. A line has one box per piece
// of inline markup (a link, code, bold), so the box must hold the mouse's x too. A mouse off the range, e.g. at the
// end of a drag, takes its last box.
const near = (range, x, y) => {
  const rects = [...range.getClientRects()];
  const found = rects.findIndex((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
  const r = rects[found === -1 ? rects.length - 1 : found];
  const rect = new DOMRect(Math.min(Math.max(x, r.left), r.right), r.top, 0, r.height);
  return { getBoundingClientRect: () => rect, getClientRects: () => [rect] };
};

const hits = (range, { clientX: x, clientY: y }) =>
  [...range.getClientRects()].some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
const same = (a, b) =>
  a.compareBoundaryPoints(Range.START_TO_START, b) === 0 && a.compareBoundaryPoints(Range.END_TO_END, b) === 0;
// The one pick: a clicked sentence, or a selection in the reply. The highlight and the popup read only this. The
// browser selection is an input to it, and stays until a popup button is pressed, so Ctrl+C still copies it.
let current = null;

// Floating UI places the element at the anchor once. It stays there while #reply scrolls. Resolves once it is placed.
// Only then can it take focus.
const show = async (el, anchor) => {
  // Invisible until placed, so it never shows at its last position and then jumps.
  el.style.visibility = "hidden";
  el.hidden = false;
  const { x, y } = await computePosition(anchor, el, {
    placement: "top",
    strategy: "fixed",
    middleware: [inline(), offset(8), flip(), shift({ padding: 8 })],
  });
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, visibility: "" });
};
const hideAll = () => {
  picked.clear();
  pick.hidden = true;
  box.hidden = true;
  hints.hide();
};

// The comment being written: a new one (no index) or an existing one.
let editing = null;
const openBox = async (range, anchor, index) => {
  input.value = index === undefined ? "" : comments[index].comment;
  editing = { range, index, before: input.value };
  pick.hidden = true;
  await show(box, anchor);
  input.focus();
};

// The pill's turn: the nearest other page with comments to send.
let pillTurn = null;
const render = () => {
  for (const look of Object.values(looks)) look.clear();
  for (const c of comments) looks[c.state].add(c.range);
  const out = pending();
  const ids = turns.ids();
  const older = out.filter((c) => c.turn !== ids.at(-1)).length;
  submit.hidden = out.length === 0;
  submit.textContent =
    `Send ${out.length} comment${out.length === 1 ? "" : "s"} · Alt+Enter` + (older ? ` · ${older} from older turns` : "");
  // The pill: comments to send on other pages, and the nearest such page. A tie goes to the newer page.
  const open = ids.indexOf(turns.open());
  const away = out.filter((c) => c.turn !== turns.open() && ids.includes(c.turn));
  pill.hidden = away.length === 0;
  if (!away.length) return;
  const at = away
    .map((c) => ids.indexOf(c.turn))
    .reduce((best, i) => (Math.abs(i - open) < Math.abs(best - open) || (Math.abs(i - open) === Math.abs(best - open) && i > best) ? i : best));
  pillTurn = ids[at];
  pill.textContent = `${away.length} unsent · turn ${at + 1}`;
};

// An empty comment deletes it. That is the only way to delete one. Changed text makes a comment unsent again.
const save = () => {
  const text = input.value.trim();
  const { range, index } = editing;
  if (index === undefined) {
    if (text) add(range, text);
  } else if (text) {
    if (text !== comments[index].comment) Object.assign(comments[index], { comment: text, state: "unsent" });
  } else {
    comments.splice(index, 1);
  }
  editing = null;
  hideAll();
  render();
};

// Numbered list: each quote as a blockquote, its comment under it.
const quoted = (c) => c.text.trim().split("\n").map((line) => `> ${line}`).join("\n   ");
const message = (list) => list.map((c, i) => `${i + 1}. ${quoted(c)}\n   ${c.comment}`).join("\n\n");

// The grid's buttons, built once. Each one acts on the current pick: its text becomes the comment, with no box to write
// in; an entry with no text (Reply) opens the box. The key, tiny in the corner, does the same (see the keydown below).
const run = (phrase) => {
  getSelection().removeAllRanges();
  if (!phrase.text) return openBox(current, pickAnchor);
  add(current, phrase.text);
  hideAll();
  render();
};
const byKey = new Map(PHRASES.map((p) => [p.key, p]));
for (const phrase of PHRASES) {
  const button = document.createElement("button");
  button.type = "button";
  button.title = phrase.text ? `${phrase.label}: ${phrase.text}` : phrase.label;
  button.setAttribute("aria-label", phrase.label);
  const key = document.createElement("span");
  key.className = "key";
  key.textContent = phrase.key.toUpperCase();
  button.append(createElement(phrase.icon), key);
  button.onclick = () => run(phrase);
  pick.append(button);
}

// The grid sits right above the picked sentence (or right below it), at the mouse's x: its anchor spans the
// sentence's full height, so the grid never covers any of its lines.
const span = (range, x) => {
  const bounds = range.getBoundingClientRect();
  const rect = new DOMRect(x, bounds.top, 0, bounds.height);
  return { getBoundingClientRect: () => rect, getClientRects: () => [rect] };
};
let pickAnchor = null;

// The pick changes only here. A pick that is already on view keeps its popup where it is. Only text on a page takes a
// comment, since each comment belongs to a turn.
const pickRange = (range, anchor) => {
  if (!pageOf(range.startContainer)) return;
  if (!pick.hidden && same(range, current)) return;
  if (!box.hidden) save();
  current = range;
  pickAnchor = anchor;
  picked.clear();
  picked.add(range);
  return show(pick, span(range, anchor.getBoundingClientRect().x));
};

// The browser selection, when it is text in the reply.
const selected = () => {
  const selection = getSelection();
  if (selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0).cloneRange();
  if (!reply.contains(range.commonAncestorContainer) || range.getClientRects().length === 0) return null;
  return range;
};

// A drag changes the selection on every move, so its end is read on mouseup. A selection made any other way, by
// keyboard or by script, is read on selectionchange, with the popup at its end. This handler never changes the
// selection, so it can't trigger itself.
let pressed = false;
document.addEventListener("mousedown", () => (pressed = true), true);
window.addEventListener("mouseup", () => (pressed = false), true);
document.addEventListener("selectionchange", () => {
  if (pressed) return;
  const range = selected();
  if (range) return pickRange(range, near(range, Infinity, 0));
});

reply.addEventListener("mouseup", (event) => {
  const range = selected();
  if (range) return pickRange(range, near(range, event.clientX, event.clientY));
  // Links, file references (web/refs.js) and buttons keep their click, also inside a commented range.
  if (event.target.closest("a, button, .file-ref.ok")) return;
  const index = comments.findIndex((c) => hits(c.range, event));
  if (index !== -1) {
    const { range: commented } = comments[index];
    return openBox(commented, near(commented, event.clientX, event.clientY), index);
  }
  // A single click picks the sentence under it.
  if (event.detail !== 1) return;
  const sentence = sentenceAt(event.clientX, event.clientY);
  if (sentence) return pickRange(sentence, near(sentence, event.clientX, event.clientY));
});

// A press outside the floating elements closes them. An open comment box saves first, so a stray click never loses
// what was typed.
document.addEventListener("mousedown", (event) => {
  if (pick.contains(event.target) || box.contains(event.target)) return;
  if (!box.hidden) save();
  else hideAll();
});

// A label names a sentence: pick it as a click near its start would. A comment there opens, as a click on it does. A
// capital last letter skips the grid and opens the comment box.
const pickLabeled = async (range, secondary) => {
  getSelection().removeAllRanges();
  const first = range.getClientRects()[0];
  const point = { clientX: first.left + Math.min(8, first.width / 2), clientY: first.top + first.height / 2 };
  const index = comments.findIndex((c) => hits(c.range, point));
  if (index !== -1) {
    const { range: commented } = comments[index];
    return openBox(commented, near(commented, point.clientX, point.clientY), index);
  }
  await pickRange(range, near(range, point.clientX, point.clientY));
  if (secondary) return openBox(current, pickAnchor);
};
// A label names a sentence or a link. A link's capital last letter opens the editor instead of the peek.
const pickTarget = (target, secondary) => {
  if (target instanceof Range) return pickLabeled(target, secondary);
  return secondary ? edit(target) : follow(target);
};

// What F labels: sentences and links, sentences only, or links only. Shift+F moves to the next mode. The mode is saved
// (settings.js) and shows in the turn bar. Only sentences on a page get a label, not the empty note.
const MODES = { mixed: "sentences + links", sentences: "sentences", links: "links" };
const modeLabel = document.getElementById("label-mode");
const labelMode = () => (Object.hasOwn(MODES, settings.get("labelMode")) ? settings.get("labelMode") : "mixed");
const showMode = () => (modeLabel.textContent = `F: ${MODES[labelMode()]}`);
settings.onLoad(showMode);
showMode();
const nextMode = () => {
  const names = Object.keys(MODES);
  settings.set("labelMode", names[(names.indexOf(labelMode()) + 1) % names.length]);
  showMode();
};
const labelTargets = () => {
  const mode = labelMode();
  const sentences =
    mode === "links" ? [] : sentencesIn(reply).filter((range) => hints.inView(range, reply) && pageOf(range.startContainer));
  const links = mode === "sentences" ? [] : linksInView();
  return [...sentences, ...links];
};

// Every key checks the mode first, and each mode owns its keys. Only keys that reach the pane, so a focused terminal
// keeps its keys. Box: the textarea owns every key (below). Labels: they show (views/hints.js). Grid: a sentence is
// picked; each entry's key presses it, Shift with the key also sends all comments, and Esc closes the grid and drops
// the pick. Reading: F shows the labels, Shift+F changes what F labels. Both work on older pages too.
pane.addEventListener("keydown", (event) => {
  if (!box.hidden || event.ctrlKey || event.altKey || event.metaKey) return;
  if (hints.active()) return hints.key(event);
  const key = event.key.toLowerCase();
  if (!pick.hidden) {
    if (key === "escape") {
      event.preventDefault();
      getSelection().removeAllRanges();
      return hideAll();
    }
    const phrase = byKey.get(key);
    if (!phrase) return;
    event.preventDefault();
    run(phrase);
    // Reply has no text: it opens the box, where Alt+Enter sends.
    if (event.shiftKey && phrase.text) sendAll();
    return;
  }
  if (key === "f" && event.shiftKey) {
    event.preventDefault();
    return nextMode();
  }
  if (key !== "f") return;
  event.preventDefault();
  return hints.show(labelTargets(), pickTarget, "f");
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey) {
    event.preventDefault();
    save();
  } else if (event.key === "Escape") {
    // Esc cancels. Changed text asks first, so it is never lost by accident.
    if (input.value.trim() !== editing.before.trim() && !confirm("Discard this comment's changes?")) return;
    editing = null;
    hideAll();
  }
});

// Every reload or close asks first. Comments live only in page memory.
window.addEventListener("beforeunload", (event) => event.preventDefault());

// The page on view is about to hide (views/last.js). An open box saves, so nothing typed is lost, and the popups close.
export const leavePage = () => {
  if (!box.hidden) save();
  hideAll();
};

// Re-reads the turns: a new turn, or another page on view, changes the Send label and the pill.
export const refresh = () => render();

export const clear = () => {
  comments.length = 0;
  editing = null;
  hideAll();
  render();
};

// Compared with the paste tags gone and the whitespace collapsed: the terminal and Claude Code change both.
const flat = (text) => text.replace(/<\/?pasted_content\b[^>]*>/g, "").replace(/\s+/g, " ").trim();
// A comment on its way is sent once a prompt holds both its quote, as the message writes it, and its comment. One that
// never shows up stays on its way, and the next Send includes it.
export const confirmSent = (prompt) => {
  const text = flat(prompt.text);
  const seen = comments.filter(
    (c) => c.state === "sending" && text.includes(flat(quoted(c))) && text.includes(flat(c.comment)),
  );
  for (const c of seen) c.state = "sent";
  if (seen.length) render();
};

// Sends every unsent and on-its-way comment, from all pages, to claude as one message. Set by init.
let send = null;
const sendAll = () => {
  const out = pending();
  if (!out.length) return;
  send(message(out));
  for (const c of out) c.state = "sending";
  render();
};

export const init = (wiring) => {
  ({ send, turns } = wiring);
  pill.addEventListener("click", () => turns.go(pillTurn));
  submit.addEventListener("click", sendAll);
  // Alt+Enter or Ctrl+Enter anywhere in the reply pane sends. In the comment box it saves that comment first.
  // Alt+Enter, because right Ctrl is the speech-to-text key.
  // The terminal is outside the pane, so its Ctrl+Enter still goes to claude.
  pane.addEventListener("keydown", (event) => {
    if (!(event.key === "Enter" && (event.altKey || event.ctrlKey))) return;
    event.preventDefault();
    if (!box.hidden) save();
    sendAll();
  });
};

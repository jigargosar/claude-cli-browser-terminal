// View "last": the page of the last turn: the prompt, Claude's text rendered as markdown, and what Claude did between
// the texts (views/turn.js).
import { createElement, MessageSquareText } from "lucide";
import { render } from "../markdown.js";
import { linkify } from "../refs.js";
import { newTurnPage } from "./turn.js";

const reply = document.getElementById("reply");
const status = document.getElementById("reply-status");
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

// One kept page per turn inside #reply, which stays the scroller. A page is drawn once, when its turn first shows, and
// only hidden while another page shows, so its text nodes, and the comments on them, survive. Each page keeps its own
// scroll. The empty note shows while there are no turns.
const placeholder = reply.querySelector(".empty");

// Each code block gets a bar with Wrap and Copy. Blocks start wrapped. marked has no extension for this
// (marked.js.org, Known Extensions).
const addCodeBars = (root) => {
  for (const pre of root.querySelectorAll("pre")) {
    // A page grows by appending, so a block may already have its bar.
    if (pre.parentElement.classList.contains("code-block")) continue;
    pre.classList.add("wrap");
    const block = document.createElement("div");
    block.className = "code-block";
    block.innerHTML =
      '<div class="code-bar"><button type="button" data-code="wrap" aria-pressed="true">Wrap</button>' +
      '<button type="button" data-code="copy">Copy</button></div>';
    pre.replaceWith(block);
    block.prepend(pre);
  }
};

// One listener serves every block. #reply itself is never replaced, so it outlives each reply.
reply.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-code]");
  if (!button) return;
  const pre = button.closest(".code-block").querySelector("pre");
  if (button.dataset.code === "wrap") {
    button.setAttribute("aria-pressed", pre.classList.toggle("wrap"));
  } else {
    await navigator.clipboard.writeText(pre.textContent);
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = "Copy"), 1200);
  }
});

// A page is one turn, in transcript order. A turn runs from its prompt to the next, prompt included, so a fresh prompt
// opens its page at once. Items before the first prompt, e.g. session start hooks, have no page unless Claude acted.
// Each turn also carries the permission mode and the session cost as they stood at its end.
const SHOWN = new Set(["prompt", "reply", "thinking", "tool_use"]);
const turnsOf = (items) => {
  const turns = [[]];
  let mode = null;
  let cost = null;
  for (const i of items) {
    if (i.kind === "prompt") turns.push([]);
    turns.at(-1).push(i);
    if (i.kind === "mode") mode = i.mode;
    if (i.kind === "cost") cost = i.usd;
    Object.assign(turns.at(-1), { mode, cost });
  }
  return turns.filter((turn) => turn.some((i) => SHOWN.has(i.kind)));
};

// One node per text block, so an unclosed code fence in one cannot swallow the next.
const replyNode = (item) => {
  const node = document.createElement("div");
  node.className = "turn-text";
  node.innerHTML = render(item.text);
  addCodeBars(node);
  linkify(node);
  return node;
};

// True while claude waits on a dialog (server.mjs). Only the latest turn can wait.
let waiting = false;
// A page grows only by appending. No text node already on the page is replaced or moved, so its comments survive.
const fill = (page, turn, latest) => {
  for (const item of turn) page.add(item);
  page.update({ latest, mode: turn.mode, cost: turn.cost, waiting: latest && waiting });
};

// The kept pages, keyed by their turn's first item. data-turn names the page's turn to the comments
// (views/comments.js).
/** @type {Map<string, {el: HTMLDivElement, page: ReturnType<typeof newTurnPage>, scroll: number}>} */
const pages = new Map();
// The page on view, or null.
let onView = null;
const pageFor = (turn) => {
  const id = turn[0].id;
  if (!pages.has(id)) {
    const el = document.createElement("div");
    el.dataset.turn = id;
    el.hidden = true;
    reply.append(el);
    pages.set(id, { el, page: newTurnPage(el, { replyNode }), scroll: 0 });
  }
  return pages.get(id);
};

// Back and forward: ‹ › beside the gear, or ← → while the reply has focus. viewing is the open page's index, or null
// while the page follows the latest turn. An older page stays put while new output arrives; "new" then shows, and
// clicking it, or stepping past the last page, follows the latest again.
const prevButton = document.getElementById("turn-prev");
const nextButton = document.getElementById("turn-next");
const label = document.getElementById("turn-label");
const newBadge = document.getElementById("turn-new");
const jumpButton = document.getElementById("turn-jump");
jumpButton.append(createElement(MessageSquareText));
let turns = [];
let viewing = null;
// The latest output's id when the reader left the latest page. Newer output turns on "new".
let leftAt = null;
// Set by init (main.js). leaving: the page on view is about to hide, so the comments save an open box first.
// changed: the turns or the open page changed.
let leaving = () => {};
let changed = () => {};
// The latest turn's first item names it, so new output can tell growth from a new turn.
let latestTurn = null;

const latestId = () => turns.at(-1)?.findLast((i) => i.at).id ?? null;
// The open page's turn, e.g. "Turn 5 of 12".
const turnLabel = () => (turns.length ? `Turn ${(viewing ?? turns.length - 1) + 1} of ${turns.length}` : "");
const updateNav = () => {
  const at = viewing ?? turns.length - 1;
  label.textContent = turnLabel();
  prevButton.disabled = at <= 0;
  nextButton.disabled = at >= turns.length - 1;
  newBadge.hidden = viewing === null || latestId() === leftAt;
  jumpButton.disabled = !turns.at(-1)?.some((i) => i.kind === "reply");
  changed();
};

// Shows the turn's page at the scroll it had, and hides the page that was on view. A new page starts at its top.
const reveal = (turn) => {
  const next = pageFor(turn);
  fill(next.page, turn, turn === turns.at(-1));
  if (next === onView) return;
  if (onView) {
    onView.scroll = reply.scrollTop;
    onView.el.hidden = true;
  }
  placeholder.hidden = true;
  next.el.hidden = false;
  reply.scrollTop = next.scroll;
  onView = next;
};

// The latest turn's page follows it, on view or hidden.
const drawLatest = (turn) => {
  const last = turn.findLast((i) => i.at);
  status.textContent = `Updated ${timeFormat.format(new Date(last.at))}`;
  // The same turn grew: append, so the text on the page, its comments and its scroll stay as they are. During a
  // pending crossfade there is no page yet; the swap draws the turn as it is by then.
  if (turn[0].id === latestTurn) {
    if (pages.has(latestTurn)) fill(pages.get(latestTurn).page, turn, true);
    return;
  }
  // The page that was latest stops showing "Running".
  const before = turns.find((t) => t[0].id === latestTurn);
  if (before && pages.has(latestTurn)) fill(pages.get(latestTurn).page, before, false);
  latestTurn = turn[0].id;
  // Hidden behind an older page: no crossfade, and the older page keeps its scroll. The new page starts at its top.
  if (viewing !== null) {
    fill(pageFor(turn).page, turn, true);
    return;
  }
  // The page on view hides, so an open comment box saves first.
  leaving();
  // A new turn starts at its top. The swap runs in a view transition, so the old page crossfades into the new one
  // (base.css) and the text never slides past the eye. It draws the latest turn, which may have grown meanwhile. An
  // older page opened in between keeps the view.
  const swap = () => {
    const latest = turns.at(-1);
    if (viewing === null) reveal(latest);
    else fill(pageFor(latest).page, latest, true);
  };
  document.startViewTransition(swap).ready.catch(() => {
    // A skipped transition rejects ready, e.g. a hidden tab or a newer transition. The swap still runs, so only the
    // crossfade is lost. A failed swap reaches the error banner through updateCallbackDone instead.
    // Empty on purpose: this catch recovers, so it does not break the no-empty-catch rule. No error is swallowed.
    // https://drafts.csswg.org/css-view-transitions-1/#skip-the-view-transition-algorithm
  });
};

// Back to the latest page, at the scroll it had.
const followLatest = () => {
  viewing = null;
  if (turns.length) reveal(turns.at(-1));
};

// Called on every new item.
export const show = (items) => {
  turns = turnsOf(items);
  if (viewing !== null && viewing >= turns.length - 1) followLatest();
  // Pages of turns no longer in the list, e.g. after /clear, go. The page on view stays until another replaces it.
  const ids = new Set(turns.map((t) => t[0].id));
  for (const [id, p] of pages) {
    if (ids.has(id) || p === onView) continue;
    p.el.remove();
    pages.delete(id);
  }
  if (!turns.length) {
    latestTurn = null;
    for (const p of pages.values()) p.el.remove();
    pages.clear();
    onView = null;
    placeholder.hidden = false;
    status.textContent = "Waiting for the first reply";
  } else {
    drawLatest(turns.at(-1));
  }
  updateNav();
};

// A new session, e.g. /clear: its turns are not the old ones, so the page follows the latest again.
export const reset = () => {
  if (viewing !== null) followLatest();
};

const go = (to) => {
  const at = viewing ?? turns.length - 1;
  if (to < 0 || to >= turns.length || to === at) return;
  // The page on view hides, so an open comment box saves first.
  leaving();
  if (to === turns.length - 1) {
    followLatest();
  } else {
    if (viewing === null) leftAt = latestId();
    viewing = to;
    reveal(turns[to]);
  }
  updateNav();
};

// For the comments (views/comments.js): the open page's turn, every turn in order, and a jump to a turn's page. A turn
// is named by its first item's id, as data-turn names its page.
export const openTurn = () => (turns.length ? turns[viewing ?? turns.length - 1][0].id : null);
export const turnIds = () => turns.map((t) => t[0].id);
export const goTo = (id) => go(turns.findIndex((t) => t[0].id === id));

// Jump: the start of Claude's first text in the latest turn scrolls, smoothly, to just under the turn's sticky status
// bar, with the bar's own bottom margin as the gap. From an older page it follows the latest first. Nothing happens
// while the latest turn has no text, or while a new turn's crossfade waits to draw it.
export const jumpToReply = () => {
  if (jumpButton.disabled) return;
  if (viewing !== null) go(turns.length - 1);
  const latest = pages.get(latestTurn);
  const text = latest && !latest.el.hidden && latest.el.querySelector(".turn-text");
  if (!text) return;
  const bar = latest.el.querySelector(".turn-status");
  const gap = parseFloat(getComputedStyle(bar).marginBottom);
  const top = reply.scrollTop + text.getBoundingClientRect().top - reply.getBoundingClientRect().top - bar.offsetHeight - gap;
  reply.scrollTo({ top, behavior: "smooth" });
};

// The running turn's elapsed time ticks.
const tick = () => {
  const turn = turns.at(-1);
  if (turn && pages.has(latestTurn)) pages.get(latestTurn).page.update({ latest: true, mode: turn.mode, cost: turn.cost, waiting });
};
setInterval(tick, 1000);

export const setWaiting = (next) => {
  waiting = next;
  tick();
};

export const init = (wiring) => {
  ({ leaving, changed } = wiring);
};

prevButton.addEventListener("click", () => go((viewing ?? turns.length - 1) - 1));
nextButton.addEventListener("click", () => go((viewing ?? turns.length - 1) + 1));
newBadge.addEventListener("click", () => go(turns.length - 1));
jumpButton.addEventListener("click", jumpToReply);
reply.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  go((viewing ?? turns.length - 1) + step);
});

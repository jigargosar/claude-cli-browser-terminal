// Wiring only. Each module owns one part of the page; this file connects them and grows one line per new module.
import { showError } from "./errors.js";
import * as terminal from "./terminal.js";
import { initDivider } from "./divider.js";
import { connect } from "./socket.js";
import "./reader.js";
import * as settings from "./settings.js";
import * as last from "./views/last.js";
import * as currentTask from "./current-task.js";
import * as comments from "./views/comments.js";
import { tabbable } from "tabbable";

const status = document.getElementById("reply-status");

const divider = initDivider({ onDragEnd: terminal.refit });

// The conversation as the server read it from claude's transcript. Views are functions of this list.
let items = [];
// A rebuild reloads the page, but never mid-turn: a reload loses the comments. It waits for the turn's end.
// A turn is open when the last prompt comes after the last turn end.
let reloadPending = false;
const midTurn = () => items.findLast((i) => i.kind === "prompt" || i.kind === "turn_end")?.kind === "prompt";
const server = connect({
  size: terminal.size,
  // Applied and refit before the socket sends its first size, so claude starts at the saved split.
  onSettings: (saved) => {
    settings.load(saved);
    terminal.refit();
    server.log(`loaded ${new URL(import.meta.url).pathname.split("/").pop()}`);
  },
  onOutput: terminal.write,
  onError: showError,
  // The whole list: on connect, and when the session changes (e.g. /clear). The old comments point at gone text.
  // Cleared first, so the new list replaces the page instead of joining it.
  onItems: (list) => {
    items = list;
    comments.clear();
    last.reset();
    last.show(items);
    currentTask.show(items);
  },
  onItem: (item) => {
    items.push(item);
    if (item.kind === "hook") currentTask.show(items);
    // Comments live on the latest page. A growing turn only appends. A new turn joins the page while comments are
    // pending, so they clear only when a new turn replaces the page, with none pending.
    if (last.show(items)) {
      comments.clear();
    }
    if (item.kind === "turn_end" && reloadPending) {
      server.log("reload at turn end");
      location.reload();
    }
  },
  onWaiting: last.setWaiting,
  onReload: () => {
    if (midTurn()) {
      reloadPending = true;
      server.log("reload deferred, mid-turn");
    } else {
      server.log("reload now");
      location.reload();
    }
  },
  onClosed: ({ line, status: text }) => {
    terminal.write(`\r\n[${line}]\r\n`);
    status.textContent = text;
    comments.setDisconnected();
  },
});
terminal.onInput(server.input);
terminal.onResize(server.resize);
settings.onSave(server.saveSettings);
// Comments go to claude as one pasted message, then Enter, as if typed in the terminal. Focus stays where it is: the
// reply pane is where reading and commenting go on.
comments.init({
  cycleDivider: divider.cycle,
  send: (text) => {
    terminal.paste(text);
    server.input("\r");
  },
});
// An older page is read-only. The latest page, and its comments, wait hidden until the reader steps back to it.
last.init({ readOnly: comments.setReadOnly, keep: comments.pending });

// Focus: the reply pane has it from page load, a reload included. Alt+` moves between the panes, and so does Tab
// while its mode is on (both in the capture phase, so xterm never sees the key). Into the reply pane, it lands on the
// pane's first stop, e.g. a button of the open settings panel; with no stop, on the reply text, so the keys still scroll it.
// The terminal is xterm's container only. The peek (refs.js) also sits in #terminal-pane, and is not the terminal.
const terminalPane = document.getElementById("term");
const replyPane = document.getElementById("reply-pane");
const reply = document.getElementById("reply");
reply.focus({ preventScroll: true });
// The reply's content is read, never focused: its folds, their checkboxes, code buttons and links are many, and focus
// on them would scroll the reply and take keys such as Space. Tab skips everything inside the reply. A click on any of
// them still works, but the focus goes to the reply itself, as a click on its text does, so Space still scrolls and F
// still labels.
const paneStops = () => tabbable(replyPane).filter((stop) => !reply.contains(stop));
reply.addEventListener("mousedown", (e) => {
  if (!e.target.closest("summary, button, input, a")) return;
  e.preventDefault();
  reply.focus({ preventScroll: true });
});
// The Send button never takes the focus. tabindex="-1" (index.html) keeps it out of Tab and Alt+`. A click on it
// leaves the focus where it is.
document.getElementById("comment-submit").addEventListener("mousedown", (e) => e.preventDefault());
const switchPane = () => {
  if (!terminalPane.contains(document.activeElement)) terminal.focus();
  else (paneStops()[0] ?? reply).focus();
};
document.addEventListener(
  "keydown",
  (e) => {
    if (!(e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "Backquote")) return;
    e.preventDefault();
    e.stopPropagation();
    switchPane();
  },
  true,
);
// Ctrl+I, anywhere, toggles what Tab does: switch panes (the default), or go to claude. Saved per project, and shown
// beside the F key's mode.
const tabMode = document.getElementById("tab-mode");
const tabSwitches = () => settings.get("tabSwitchesPanes") ?? true;
const showTabMode = () => (tabMode.textContent = tabSwitches() ? "Tab: switches between panes" : "Tab: stays in its pane");
settings.onLoad(showTabMode);
showTabMode();
document.addEventListener(
  "keydown",
  (e) => {
    if (!e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || e.key.toLowerCase() !== "i") return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    settings.set("tabSwitchesPanes", !tabSwitches());
    showTabMode();
  },
  true,
);
// Tab and Shift+Tab cycle the reply pane's stops and wrap at either end, so focus stays trapped in the pane. Nothing in
// the reply is a stop. From it, or from nowhere, Tab picks the first stop and Shift+Tab the last. With no stop,
// Tab moves to the terminal, and from the terminal back, while its mode is on. A held Tab moves once. Otherwise the
// terminal keeps Tab for claude. Shift+Tab in the terminal is always claude's.
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
    const active = document.activeElement;
    const switches = tabSwitches() && !e.shiftKey;
    const inTerminal = terminalPane.contains(active);
    if (inTerminal && !switches) return;
    e.preventDefault();
    const stops = paneStops();
    if (inTerminal || !stops.length) {
      e.stopPropagation();
      if (switches && !e.repeat) switchPane();
      return;
    }
    const step = e.shiftKey ? -1 : 1;
    const at = stops.indexOf(active);
    const next = at < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (at + step + stops.length) % stops.length;
    stops[next].focus();
  },
  true,
);
// The focus mark on the divider (base.css) shows which pane gets the keys, or none. Focusout runs before focus
// lands, so it reads the result after the move.
const markFocus = () => {
  const active = document.activeElement;
  document.body.dataset.focus = terminalPane.contains(active) ? "terminal" : replyPane.contains(active) ? "reply" : "none";
};
document.addEventListener("focusin", markFocus);
document.addEventListener("focusout", () => setTimeout(markFocus));
markFocus();
// A bare Alt tap focuses the browser's menu (Chrome and Edge on Windows). Swallowed, so focus stays in the page.
for (const type of ["keydown", "keyup"]) {
  document.addEventListener(type, (e) => e.key === "Alt" && e.preventDefault(), true);
}
// Focus that lands nowhere goes back to the pane that last had it: the terminal, or the reply text. A focused element
// that hides, e.g. the comment box after a save, drops focus to the body. A window switch, e.g. a link opened in a new
// tab, also fires focusout, but the element keeps focus, so the page comes back to it.
let lastPane = "reply";
document.addEventListener("focusin", () => {
  if (terminalPane.contains(document.activeElement)) lastPane = "terminal";
  else if (replyPane.contains(document.activeElement)) lastPane = "reply";
});
document.addEventListener("focusout", () =>
  setTimeout(() => {
    if (document.activeElement !== document.body) return;
    if (lastPane === "reply") reply.focus({ preventScroll: true });
    else terminal.focus();
  }),
);

// Wiring only. Each module owns one part of the page; this file connects them and grows one line per new module.
import { showError } from "./errors.js";
import * as terminal from "./terminal.js";
import { initDivider } from "./divider.js";
import { connect } from "./socket.js";
import * as project from "./project.js";
import "./reader.js";
import "./app-info.js";
import * as settings from "./settings.js";
import * as last from "./views/last.js";
import * as comments from "./views/comments.js";
import { isTabbable, tabbable } from "tabbable";

const status = document.getElementById("reply-status");
const terminalPane = document.getElementById("terminal-pane");
const replyPane = document.getElementById("reply-pane");
const reply = document.getElementById("reply");

initDivider({ onDragEnd: terminal.refit });

// The conversation as the server read it from claude's transcript. Views are functions of this list.
let items = [];
// A rebuild reloads the page, but never mid-turn: a reload loses the comments. It waits for the turn's end.
// A turn is open when the last prompt comes after the last turn end.
let reloadPending = false;
const midTurn = () => items.findLast((i) => i.kind === "prompt" || i.kind === "turn_end")?.kind === "prompt";
const server = connect({
  size: terminal.size,
  onProject: project.show,
  // Applied and refit before the socket sends its first size, so claude starts at the saved split.
  onSettings: (saved) => {
    settings.load(saved);
    terminal.refit();
    server.log(`loaded ${new URL(import.meta.url).pathname.split("/").pop()}`);
  },
  onOutput: terminal.write,
  onError: showError,
  // The whole list: on connect, and when the session changes (e.g. /clear). The old comments point at gone text.
  onItems: (list) => {
    items = list;
    last.reset();
    last.show(items);
    comments.clear();
  },
  onItem: (item) => {
    items.push(item);
    // Every turn keeps its page, so a new turn clears no comments. A prompt may be the comments that were sent, or a
    // prompt typed in the terminal (readAfterSend).
    last.show(items);
    if (item.kind === "prompt") {
      comments.confirmSent(item);
      readAfterSend();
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
  },
});
// A prompt typed in the terminal moves the focus to the reply text once claude has it, so the reply is read next.
// Enter alone can't tell: it also answers claude's dialogs and menus. The prompt's arrival in the transcript can.
// Only when nothing was typed since that Enter, so a next message typed ahead never loses its keys to the reply.
let enterWasLast = false;
terminal.onInput((data) => {
  // Ends with: dictation tools and plain pastes can send the text and the Enter as one chunk.
  enterWasLast = data.endsWith("\r");
  server.input(data);
});
const readAfterSend = () => {
  if (!enterWasLast || !terminalPane.contains(document.activeElement)) return;
  enterWasLast = false;
  reply.focus({ preventScroll: true });
};
terminal.onResize(server.resize);
settings.onSave(server.saveSettings);
// Comments go to claude as one pasted message, then Enter, as if typed in the terminal. Focus stays in the reply pane,
// on the reply text, so the reply is read next. The Send button stays while the comments are on their way, so the
// focus goes to the reply text, not to it.
comments.init({
  send: (text) => {
    terminal.paste(text);
    server.input("\r");
    reply.focus({ preventScroll: true });
  },
  turns: { open: last.openTurn, ids: last.turnIds, go: last.goTo },
});
// Before a page hides, an open comment box saves. A new turn or another page re-reads the Send label and the pill.
last.init({ leaving: comments.leavePage, changed: comments.refresh });
terminal.focus();

// Focus: Alt+` is the only key between the panes (capture phase, so xterm never sees the key). A sent response also
// moves the focus to the reply text (above). Into the reply pane,
// it lands on the pane's first stop, e.g. the Send button; with no stop, on the reply text, so the keys still scroll
// it.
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
document.addEventListener(
  "keydown",
  (e) => {
    if (!(e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "Backquote")) return;
    e.preventDefault();
    e.stopPropagation();
    if (!terminalPane.contains(document.activeElement)) terminal.focus();
    else (paneStops()[0] ?? reply).focus();
  },
  true,
);
// Alt+J jumps to the latest reply's start (views/last.js), from either pane, and the focus stays where it is. Capture
// phase, so xterm never sees the key. Claude Code's docs list no Alt+J.
document.addEventListener(
  "keydown",
  (e) => {
    if (!(e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey && e.code === "KeyJ")) return;
    e.preventDefault();
    e.stopPropagation();
    last.jumpToReply();
  },
  true,
);
// Tab and Shift+Tab cycle the reply pane's stops, then the divider, and wrap at either end, so focus stays out of the
// terminal. Nothing in the reply is a stop. From it, or from nowhere, Tab picks the first stop and Shift+Tab the last,
// the divider. With no stop, Tab does nothing; the narrow layout hides the divider. The terminal keeps Tab for claude.
const divider = document.getElementById("divider");
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
    const active = document.activeElement;
    if (terminalPane.contains(active)) return;
    e.preventDefault();
    const stops = [...paneStops(), divider].filter((stop) => isTabbable(stop));
    if (!stops.length) return;
    const step = e.shiftKey ? -1 : 1;
    const at = stops.indexOf(active);
    const next = at < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (at + step + stops.length) % stops.length;
    stops[next].focus();
  },
  true,
);
// The focus mark on the divider (base.css) shows which pane gets the keys, the divider, or none. Focusout runs before
// focus lands, so it reads the result after the move.
const markFocus = () => {
  const active = document.activeElement;
  document.body.dataset.focus = terminalPane.contains(active)
    ? "terminal"
    : replyPane.contains(active)
      ? "reply"
      : active === divider
        ? "divider"
        : "none";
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
let lastPane = "terminal";
document.addEventListener("focusin", () => {
  if (terminalPane.contains(document.activeElement)) lastPane = "terminal";
  else if (replyPane.contains(document.activeElement)) lastPane = "reply";
});
const backToPane = () => {
  if (lastPane === "reply") reply.focus({ preventScroll: true });
  else terminal.focus();
};
document.addEventListener("focusout", () =>
  setTimeout(() => {
    if (document.activeElement === document.body) backToPane();
  }),
);
// Esc on the divider hands the keys back to the pane that had them. Only that: an open peek stays open.
divider.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  e.preventDefault();
  backToPane();
});

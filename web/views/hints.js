// Label modes: a key labels every target in view, and typing a label picks that target. The same key, or Esc, ends it.
// F labels sentences, L labels links. Approved mockup: docs/mockups/label-hints.html. Scrolling, or opening or closing a
// fold, also ends it: the targets move. views/comments.js decides when a key belongs here.
const reply = document.getElementById("reply");

// Home row first. The mode's own key is left out, since it ends the mode.
const LETTERS = "asdjklfghqwertyuiopzxcvbnm";
// One letter each when they suffice; otherwise two letters each, so no label is the start of another.
const labelsFor = (n, letters) => {
  if (n <= letters.length) return [...letters.slice(0, n)];
  const out = [];
  for (const a of letters) for (const b of letters) out.push(a + b);
  return out.slice(0, n);
};

let hints = null;
let typed = "";
let onPick = null;
let toggle = null;
let letters = "";

export const active = () => hints !== null;

export const hide = () => {
  for (const h of hints ?? []) h.el.remove();
  hints = null;
  typed = "";
};

// A target, a Range or an element, is in view when its first line shows inside its scroller.
export const inView = (target, scroller) => {
  const first = target.getClientRects()[0];
  const view = scroller.getBoundingClientRect();
  return Boolean(first) && first.width > 0 && first.bottom > view.top && first.top < view.bottom;
};

// Labels the targets, which are in view, at their first line. pick gets the target a label names. key ends the mode.
export const show = (targets, pick, key) => {
  if (!targets.length) return;
  onPick = pick;
  toggle = key;
  letters = LETTERS.replace(key, "");
  const labels = labelsFor(targets.length, letters);
  hints = targets.map((target, i) => {
    const first = target.getClientRects()[0];
    const el = document.createElement("span");
    el.className = "hint";
    el.textContent = labels[i].toUpperCase();
    Object.assign(el.style, { left: `${first.left}px`, top: `${first.top}px` });
    document.body.append(el);
    return { target, label: labels[i], el };
  });
};

// A key while the labels show. Every key belongs to the mode, so none leaks to the reply.
export const key = (event) => {
  event.preventDefault();
  const k = event.key.toLowerCase();
  if (k === "escape" || k === toggle) return hide();
  if (!letters.includes(k)) return;
  typed += k;
  const left = hints.filter((h) => h.label.startsWith(typed));
  if (left.length === 0) return hide();
  if (left.length === 1 && left[0].label === typed) {
    const { target } = left[0];
    hide();
    return onPick(target);
  }
  for (const h of hints) {
    const on = h.label.startsWith(typed);
    h.el.hidden = !on;
    if (on) h.el.innerHTML = `<b>${typed.toUpperCase()}</b>${h.label.slice(typed.length).toUpperCase()}`;
  }
};

// Scroll events don't bubble, so they are caught on the way down. Only the reply and the peek hold targets.
document.addEventListener(
  "scroll",
  (event) => {
    if (hints && (event.target === reply || event.target.closest?.(".ref-peek"))) hide();
  },
  true,
);
reply.addEventListener("toggle", hide, true);

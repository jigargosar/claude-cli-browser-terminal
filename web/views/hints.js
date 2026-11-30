// Labels: a key labels every target in view, a sentence or a link, and typing a label picks that target. A capital
// last letter, typed with Shift, picks it for the secondary action. The same key, or Esc, ends it. Approved mockup:
// docs/mockups/label-hints.html. Scrolling, or opening or closing a fold, also ends it: the targets move.
// views/comments.js decides when a key belongs here and what the targets are.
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

// Labels the targets, which are in view, top to bottom. A sentence, a Range, gets its label at its start. A link, an
// element, gets a link blue one at its end, so a link that starts a sentence keeps both apart. pick gets the target
// and whether the last letter was a capital. key ends the mode.
const start = (target) => target.getClientRects()[0];
export const show = (targets, pick, key) => {
  if (!targets.length) return;
  onPick = pick;
  toggle = key;
  letters = LETTERS.replace(key, "");
  const ordered = targets.toSorted((a, b) => start(a).top - start(b).top || start(a).left - start(b).left);
  const labels = labelsFor(ordered.length, letters);
  hints = ordered.map((target, i) => {
    const isLink = target instanceof Element;
    const rects = target.getClientRects();
    const at = isLink ? rects[rects.length - 1] : rects[0];
    const el = document.createElement("span");
    el.className = isLink ? "hint link" : "hint";
    el.textContent = labels[i].toUpperCase();
    Object.assign(el.style, { left: `${isLink ? at.right : at.left}px`, top: `${at.top}px` });
    document.body.append(el);
    return { target, label: labels[i], el };
  });
  spreadOut();
};

// A label that overlaps one placed before it moves right, past that one, so every label stays readable.
const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const spreadOut = () => {
  const placed = [];
  for (const { el } of hints) {
    let box = el.getBoundingClientRect();
    for (let hit = placed.find((p) => overlaps(p, box)); hit; hit = placed.find((p) => overlaps(p, box))) {
      el.style.left = `${parseFloat(el.style.left) + hit.right - box.left + 2}px`;
      box = el.getBoundingClientRect();
    }
    placed.push(box);
  }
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
    return onPick(target, event.shiftKey);
  }
  for (const h of hints) {
    const on = h.label.startsWith(typed);
    h.el.hidden = !on;
    if (on) h.el.innerHTML = `<b>${typed.toUpperCase()}</b>${h.label.slice(typed.length).toUpperCase()}`;
  }
};

reply.addEventListener("scroll", hide);
reply.addEventListener("toggle", hide, true);

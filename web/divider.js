// Pane divider: drag, arrow keys, double-click resets. Saved per project (settings.js) when a change ends.
// body.dragging is set during a drag, and while an arrow key is held; the terminal pauses its refit while it is set.
// A screen reader announces it as a separator, with the terminal pane's share as its value (index.html).
import * as saved from "./settings.js";

const SPLIT_KEY = "split";
const SPLIT_DEFAULT = 50;
const STEP = 2;

export const initDivider = ({ onDragEnd }) => {
  const divider = document.getElementById("divider");
  const terminalPane = document.getElementById("terminal-pane");
  let dragging = false;
  let keying = false;
  let split = SPLIT_DEFAULT;
  const showSplit = (percent) => {
    split = percent;
    document.body.style.setProperty("--split", `${percent}%`);
    divider.setAttribute("aria-valuenow", String(Math.round(percent)));
    divider.setAttribute("aria-valuetext", `Terminal ${Math.round(percent)}%`);
  };
  const setSplit = (percent) => {
    showSplit(percent);
    saved.set(SPLIT_KEY, percent);
  };
  showSplit(split);
  saved.onLoad(() => showSplit(saved.get(SPLIT_KEY) ?? SPLIT_DEFAULT));
  // A click or drag leaves the focus where it was, so the keys keep going to the pane that had them. Only Tab focuses
  // the divider (main.js).
  divider.addEventListener("mousedown", (e) => e.preventDefault());
  divider.addEventListener("pointerdown", (e) => {
    dragging = true;
    divider.setPointerCapture(e.pointerId);
    document.body.classList.add("dragging");
  });
  divider.addEventListener("pointermove", (e) => {
    if (dragging) showSplit(Math.round((e.clientX / document.body.clientWidth) * 1000) / 10);
  });
  divider.addEventListener("lostpointercapture", () => {
    dragging = false;
    document.body.classList.remove("dragging");
    saved.set(SPLIT_KEY, split);
    onDragEnd();
  });
  // The split as it shows. The panes' minimum widths can hold the terminal pane short of the set split, so each key
  // steps from what shows, and keeps what shows: the first press back always moves the divider, and the screen reader
  // reads the real share.
  const shownSplit = () => Math.round((terminalPane.offsetWidth / document.body.clientWidth) * 1000) / 10;
  // A held key steps on each repeat, and claude gets one resize when it is released, as with a drag.
  divider.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -STEP, ArrowRight: STEP }[e.key];
    if (!step || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    keying = true;
    document.body.classList.add("dragging");
    showSplit(Math.min(90, Math.max(10, shownSplit() + step)));
    showSplit(shownSplit());
  });
  const endKeys = () => {
    if (!keying) return;
    keying = false;
    document.body.classList.remove("dragging");
    saved.set(SPLIT_KEY, split);
    onDragEnd();
  };
  divider.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") endKeys();
  });
  // Focus that leaves mid-press never gets the keyup.
  divider.addEventListener("blur", endKeys);
  divider.addEventListener("dblclick", () => setSplit(SPLIT_DEFAULT));
};

// Pane divider: drag, arrow keys, double-click resets, and cycle() steps through three stops. Saved per project
// (settings.js) when a change ends.
// body.dragging is set during a drag; the terminal pauses its refit while it is set.
import * as saved from "./settings.js";

const SPLIT_KEY = "split";
const SPLIT_DEFAULT = 50;
// The smallest either pane gets, in percent of the window. The CSS min-widths read it as --pane-min (base.css).
const PANE_MIN = 10;
// The cycle: left pane small, equal, right pane small, then back.
const STOPS = [20, 50, 80];

export const initDivider = ({ onDragEnd }) => {
  const divider = document.getElementById("divider");
  let dragging = false;
  let split = SPLIT_DEFAULT;
  const showSplit = (percent) => {
    split = percent;
    document.body.style.setProperty("--split", `${percent}%`);
  };
  const setSplit = (percent) => {
    showSplit(percent);
    saved.set(SPLIT_KEY, percent);
  };
  document.body.style.setProperty("--pane-min", `${PANE_MIN}%`);
  showSplit(split);
  saved.onLoad(() => showSplit(saved.get(SPLIT_KEY) ?? SPLIT_DEFAULT));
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
  divider.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -2, ArrowRight: 2 }[e.key];
    if (step) setSplit(Math.min(100 - PANE_MIN, Math.max(PANE_MIN, split + step)));
  });
  divider.addEventListener("dblclick", () => setSplit(SPLIT_DEFAULT));
  // Back and forth: left, center, right, center, left. From the stop nearest the divider, one step on in the current
  // direction, which turns at either end.
  let direction = 1;
  return {
    cycle: () => {
      const nearest = STOPS.reduce((best, stop, i) => (Math.abs(stop - split) < Math.abs(STOPS[best] - split) ? i : best), 0);
      if (!STOPS[nearest + direction]) direction = -direction;
      setSplit(STOPS[nearest + direction]);
    },
  };
};

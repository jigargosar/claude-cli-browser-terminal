// The goal + timer bar over the reply: the time left, live, then the current task. The task comes from the project's
// hook (.claude/hooks/current-task.mjs), whose output is a hook item in the conversation. Without that hook, no bar.
import { readClock } from "./task-clock.js";

const pane = document.getElementById("reply-pane");
const emoji = document.getElementById("task-emoji");
const name = document.getElementById("task-name");
const time = document.getElementById("task-time");
const TASK_LINE = /^current-task: (.*)$/m;
const EMOJI = { ok: "🟢", "wrap-up": "🟡", over: "🔴" };

let task = null;
const tick = () => {
  if (!task) return;
  const clock = readClock(task);
  emoji.textContent = EMOJI[clock.state];
  time.textContent = clock.time;
};
setInterval(tick, 1000);

// The latest hook output that names a task wins. "null" there means no timed task, so the bar folds away.
export const show = (items) => {
  const latest = items.findLast((i) => i.kind === "hook" && TASK_LINE.test(i.output ?? ""));
  task = latest ? JSON.parse(TASK_LINE.exec(latest.output)[1]) : null;
  pane.classList.toggle("has-task", task !== null);
  if (!task) return;
  name.textContent = task.task;
  name.title = task.task;
  tick();
};

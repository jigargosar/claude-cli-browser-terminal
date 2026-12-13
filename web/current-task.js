// The goal + timer bar over the reply: the time left, live, then the current task. The task comes from the project's
// hook (.claude/hooks/current-task.mjs), whose output is a hook item in the conversation. Without that hook, no bar.
import { renderInline } from "./markdown.js";
import { linkify } from "./refs.js";
import { readClock, seconds } from "./task-clock.js";

const pane = document.getElementById("reply-pane");
const emoji = document.getElementById("task-emoji");
const name = document.getElementById("task-name");
const time = document.getElementById("task-time");
const TASK_LINE = /^current-task: (.*)$/m;
const EMOJI = { ok: "🟢", "wrap-up": "🟡", over: "🔴", idle: "⚪" };

let task = null;
let idleSince = null;
const readIdle = () => ({ state: "idle", time: `idle for ${seconds(Date.now() - idleSince)}` });
const tick = () => {
  if (!task && !idleSince) return;
  const clock = task ? readClock(task, seconds) : readIdle();
  emoji.textContent = EMOJI[clock.state];
  time.textContent = clock.time;
};
setInterval(tick, 1000);

// The task's links work as in a reply. Drawn only when the task changes, so a link never blinks on a new prompt.
let drawn = "";
const drawName = (text) => {
  if (text === drawn) return;
  drawn = text;
  name.innerHTML = renderInline(text);
  name.title = name.textContent;
  return linkify(name);
};

// The latest hook output that names a task wins. "null" there means no timed task. Idle starts at the first "null" after
// the last task, or at the session's first one.
export const show = (items) => {
  const outputs = items
    .filter((i) => i.kind === "hook" && TASK_LINE.test(i.output ?? ""))
    .map((i) => ({ at: i.at, task: JSON.parse(TASK_LINE.exec(i.output)[1]) }));
  task = outputs.at(-1)?.task ?? null;
  idleSince = outputs.length && !task ? Date.parse(outputs[outputs.findLastIndex((o) => o.task) + 1].at) : null;
  pane.classList.toggle("has-task", outputs.length > 0);
  tick();
  return drawName(task?.task ?? "");
};

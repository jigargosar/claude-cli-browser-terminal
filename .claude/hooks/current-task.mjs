// Goal + timer. Reads the current task, the first item in docs/todo.md, and prints it for the reply page
// (web/current-task.js) and for claude. The item ends with its timer:
//   - Fix the login bug. [step 2/2, start 2026-12-12 20:35, budget 35m]
// step is optional. A paused task has no start, and holds the time spent so far: [used 12m, budget 35m].
// Runs on SessionStart, on each prompt, and after claude edits the list, so the page follows at once.
import { readFileSync } from "node:fs";
import path from "node:path";
import { text } from "node:stream/consumers";
import { minutes, readClock } from "../../web/task-clock.js";

const input = JSON.parse(await text(process.stdin));
const todo = path.join(import.meta.dirname, "../../docs/todo.md");
if (input.hook_event_name === "PostToolUse" && path.resolve(input.tool_input.file_path) !== todo) process.exit();

const MINUTE = 60_000;
const minutesIn = (field) => {
  const m = /^(\d+)m$/.exec(field);
  if (!m) throw new Error(`docs/todo.md: "${field}" is not a time such as 35m`);
  return Number(m[1]) * MINUTE;
};
const dateIn = (field) => {
  const at = Date.parse(field.replace(" ", "T"));
  if (Number.isNaN(at)) throw new Error(`docs/todo.md: "${field}" is not a start such as 2026-12-12 20:35`);
  return at;
};

const first = readFileSync(todo, "utf8").split(/\r?\n/).find((l) => l.startsWith("- ")) ?? "";
const timed = /^- (.+?)\s*\[([^[\]]*\bbudget\b[^[\]]*)\]\s*$/.exec(first);

const currentTask = () => {
  if (!timed) return null;
  const fields = Object.fromEntries(timed[2].split(",").map((f) => f.trim().split(/ (.*)/, 2)));
  return {
    task: timed[1],
    step: fields.step ?? null,
    startedAt: fields.start ? dateIn(fields.start) : null,
    usedMs: fields.used ? minutesIn(fields.used) : 0,
    budgetMs: minutesIn(fields.budget),
  };
};

const FORMAT = "`[step 1/2, start YYYY-MM-DD HH:MM, budget 35m]` at the end of the first item in docs/todo.md";
const adviceFor = (task) => {
  if (!task) return `No timed task. When the user picks one, recommend a budget. Once they agree, put ${FORMAT}.`;
  const { state, time } = readClock(task);
  const orders = {
    ok: "",
    "wrap-up": " WRAP UP: finish the current step, start no new one.",
    over: " TIME IS UP: start no new work. Say what is done and what is left, one line each. Offer to extend, pause or finish, and recommend one.",
    paused: " The task is paused. To resume, add a start and keep used.",
  };
  return `${time} of ${minutes(task.budgetMs)}.${orders[state]} The page shows the task and its countdown, so leave both out of the reply. To pause, replace start with the total time spent, such as \`used 12m\`.`;
};

const task = currentTask();
console.log(`current-task: ${JSON.stringify(task)}\n${adviceFor(task)}`);

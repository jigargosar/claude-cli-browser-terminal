// Goal + timer. Reads the current task, the first item in docs/todo.md, and prints it for the reply page
// (web/current-task.js) and for claude. The item ends with its timer:
//   - Fix the login bug. [start 2026-12-12 20:35, budget 35m]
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
  const at = Date.parse(field?.replace(" ", "T"));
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
    startedAt: dateIn(fields.start),
    budgetMs: minutesIn(fields.budget),
  };
};

// sv-SE prints local time as 2026-12-12 20:35:10.
const now = new Date().toLocaleString("sv-SE").slice(0, 16);
const adviceFor = (task) => {
  if (!task) return `No timed task. When a message names work, start its timer before the work. First ask the user for the budget with the AskUserQuestion tool, and recommend one. Never choose the budget yourself. Then, with the Edit tool, make it the first item in docs/todo.md, ending in \`[start ${now}, budget 35m]\`, with the user's budget in place of 35m.`;
  const { state, time } = readClock(task);
  const goal = ` The goal is "${task.task}". Work only on the goal. Anything else that comes up gets one line in docs/todo.md, then go back to the goal. Switch goals only when the user says so, and take the timer off the old one. Ask for the new goal's budget with the AskUserQuestion tool.`;
  const orders = {
    ok: goal,
    "wrap-up": `${goal} WRAP UP: finish the current step, start no new one.`,
    over: " TIME IS UP: stop all work, and do nothing else until the user chooses. Say what is done and what is left, one line each. Offer to extend, park or finish, and recommend one.",
  };
  return `${time} of ${minutes(task.budgetMs)}.${orders[state]} Before closing a task, show the user what changed, save any research worth keeping, and say where it is. The page shows the task and its countdown, so leave both out of the reply.`;
};

const task = currentTask();
// Only a new session asks, not a resumed or compacted one.
const isNew = input.hook_event_name === "SessionStart" && ["startup", "clear"].includes(input.source);
const opening = isNew ? "\nOpen the first reply by asking the user to bring over DCDCDC, and what they mean by it." : "";
console.log(`current-task: ${JSON.stringify(task)}\n${adviceFor(task)} Reply in at most 80 words, unless the user asks for detail.${opening}`);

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
if (input.hook_event_name === "PostToolUse" && path.resolve(input.tool_input.file_path) !== todo)
  process.exit();

const MINUTE = 60_000;
const minutesIn = (field) => {
  const m = /^(\d+)m$/.exec(field);
  if (!m) throw new Error(`docs/todo.md: "${field}" is not a time such as 35m`);
  return Number(m[1]) * MINUTE;
};
const dateIn = (field) => {
  const at = Date.parse(field?.replace(" ", "T"));
  if (Number.isNaN(at))
    throw new Error(`docs/todo.md: "${field}" is not a start such as 2026-12-12 20:35`);
  return at;
};

const first =
  readFileSync(todo, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith("- ")) ?? "";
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
const menu =
  "ask which task to do with the AskUserQuestion tool. Offer the first four items in docs/todo.md, and recommend one. Once the user picks, ask for the budget in a second AskUserQuestion, and recommend one. Never choose the task or the budget yourself.";
const adviceFor = (task) => {
  if (!task)
    return `No timed task. When the message is only a question, answer it and start nothing. Otherwise start a timer before any work. First ${menu} When the message already names the task, skip the task menu and ask only for the budget. Then, with the Edit tool, make the task the first item in docs/todo.md, ending in \`[start ${now}, budget 35m]\`, with the user's budget in place of 35m.`;
  const { state, time } = readClock(task);
  const goal = ` The goal is "${task.task}". Work only on the goal. Anything else that comes up gets one line in docs/todo.md, then go back to the goal. When the goal is done and the user has reviewed it, ${menu} Before that, switch goals only when the user says so, and ask for the new goal's budget. On a switch, take the timer off the old goal.`;
  const orders = {
    ok: goal,
    "wrap-up": `${goal} WRAP UP: finish the current step, start no new one.`,
    over: " TIME IS UP: stop all work, and do nothing else until the user chooses. Say what is done and what is left, one line each. Offer to extend, park or finish, and recommend one.",
  };
  return `${time} of ${minutes(task.budgetMs)}.${orders[state]} Before closing a task, show the user what changed, save any research worth keeping, and say where it is. The page shows the task and its countdown, so leave both out of the reply.`;
};

const task = currentTask();
console.log(
  `current-task: ${JSON.stringify(task)}\n${adviceFor(task)} Reply in at most 80 words, unless the user asks for detail.`,
);

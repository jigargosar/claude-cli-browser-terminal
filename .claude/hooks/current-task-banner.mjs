// UserPromptSubmit hook: adds the current task banner to every prompt: the task and its time left or over.
// With no task running, it prints the idle time and a workflow violation instead.
// The task is the first list item under the "# Task" heading in docs/workbox.md.
// Its nested lines hold "start: YYYY-MM-DD HH:MM" and "budget: <minutes>m".
import { existsSync, readFileSync, unlinkSync, writeFileSync, writeSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

// Human format: "2hrs 10m", "1hr", "34m", "<1m".
const clock = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return m === 0 ? "<1m" : `${m}m`;
  const hours = h === 1 ? "1hr" : `${h}hrs`;
  return m === 0 ? hours : `${hours} ${m}m`;
};

// When the idle time began. Written on the first prompt with no task running, deleted once a task runs.
const idleFile = join(root, ".claude/hooks/current-task-banner-idle-since.local.txt");
const idleSeconds = () => {
  const since = existsSync(idleFile) ? Date.parse(readFileSync(idleFile, "utf8").trim()) : NaN;
  if (!Number.isNaN(since)) return Math.max(0, Math.floor((Date.now() - since) / 1000));
  writeFileSync(idleFile, new Date().toISOString());
  return 0;
};

// One markdown block with line breaks (two trailing spaces), so the reply page puts no block margins between the lines.
const print = (bannerLines, order) =>
  writeSync(1, `Current task:\n\n${bannerLines.join("  \n")}\n\nOpen the reply with the banner above, as given, with its line breaks.\n${order}\n`);

// No task running: the workbox, its task heading, the task, its start or its budget is missing or unreadable.
const noTaskRunning = () => {
  print(
    [`⚪ ${clock(idleSeconds())} idle`, "**Workflow violation: Active task REQUIRED.**"],
    "Before other work, recommend a next task. The user picks it, words it, and sets its time.",
  );
  process.exit(0);
};

const workbox = join(root, "docs/workbox.md");
if (!existsSync(workbox)) noTaskRunning();
const lines = readFileSync(workbox, "utf8").split(/\r?\n/);

const heading = lines.findIndex((l) => /^# Task\b/.test(l));
if (heading === -1) noTaskRunning();

const section = [];
for (const l of lines.slice(heading + 1)) {
  if (/^# /.test(l)) break;
  section.push(l);
}

const at = (text) => {
  const date = new Date(text.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) noTaskRunning();
  return date;
};

const taskLine = section.find((l) => /^- /.test(l));
if (!taskLine) noTaskRunning();

// The active task's own nested lines, up to the next queued item. The queued items are the other top-level items.
const activeAt = section.indexOf(taskLine);
const nextAt = section.findIndex((l, i) => i > activeAt && /^- /.test(l));
const active = section.slice(activeAt + 1, nextAt === -1 ? undefined : nextAt);
const queued = section.filter((l, i) => i > activeAt && /^- /.test(l)).map((l) => l.replace(/^- /, ""));

const field = (name) => {
  const hit = active.find((l) => new RegExp(`^\\s+- ${name}:`).test(l));
  if (!hit) noTaskRunning();
  return hit.replace(new RegExp(`^\\s+- ${name}:\\s*`), "").trim();
};

const start = at(field("start"));
const now = Date.now();
const budget = Number.parseInt(field("budget"), 10);
if (!(budget > 0)) noTaskRunning();

if (existsSync(idleFile)) unlinkSync(idleFile);
const usedSeconds = Math.floor((now - start.getTime()) / 1000);
const budgetSeconds = budget * 60;
const task = taskLine.replace(/^- /, "");
let title;
let order = "";
if (usedSeconds >= budgetSeconds) {
  title = `🔴 ${clock(usedSeconds - budgetSeconds)} over`;
  order = "TIME IS UP: stop all work. Reply with the current task, done and pending in one line each, and a few short hint options, such as park or continue. Recommend one. No essay. Do nothing else until the user chooses.";
} else if (usedSeconds >= budgetSeconds * 0.8) {
  title = `🟡 ${clock(budgetSeconds - usedSeconds)} left · wrap up`;
  order = "WRAP UP: finish the current step, start no new one.";
} else {
  title = `🟢 ${clock(budgetSeconds - usedSeconds)} left`;
}
// Queued items: one small line each under the task, so they don't take focus from it. The reply page keeps <small> live
// (web/markdown.js).
print([title, `**${task}**`, ...queued.map((item) => `<small>${item.trim()}</small>`)], order);

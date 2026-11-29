// Dotting the Task List the FVP way, in a browser page. Usage: pnpm fvp, from the project root.
// Each "Dot it" is written to docs/fvp-list.md at once, so nothing is lost if the page or the server stops.
// Skips live in memory only. A restart asks the skipped tasks again, starting below the last dot.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import getPort from "get-port";
import { marked } from "marked";
import open from "open";
import sirv from "sirv";
import writeFileAtomic from "write-file-atomic";

const ROOT = process.cwd();
const LIST = path.join(ROOT, "docs/fvp-list.md");
const TASKS_DIR = path.join(ROOT, "docs");
const HERE = import.meta.dirname;
const FONT_DIR = path.join(ROOT, "node_modules/@fontsource/atkinson-hyperlegible-next");

// A task line: `- [ ] Pain: ... [#008](tasks/008-name.md)`. Lines without an id, such as Weeding, are not tasks here.
const TASK_LINE = /^- \[([ x.])\] (.*?)\s*\[#(\d{3})\]\((tasks\/[^)]+)\)\s*$/;

const readList = async () => {
  const text = await readFile(LIST, "utf8");
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === "# Task List");
  if (start === -1) throw new Error(`${LIST} has no "# Task List" heading`);
  const endAt = lines.findIndex((l, i) => i > start && /^# /.test(l));
  const end = endAt === -1 ? lines.length : endAt;
  const tasks = [];
  for (let i = start + 1; i < end; i++) {
    const m = lines[i].match(TASK_LINE);
    if (m) tasks.push({ line: i, status: m[1], pain: m[2].replace(/^.*?Pain:\s*/, ""), id: m[3], file: m[4] });
  }
  return { lines, eol, tasks };
};

// Sets one task's checkbox and saves the file at once.
const setStatus = async (id, status) => {
  const { lines, eol, tasks } = await readList();
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error(`#${id} is not in the Task List`);
  lines[task.line] = lines[task.line].replace(/^- \[[ x.]\] /, `- [${status}] `);
  await writeFileAtomic(LIST, lines.join(eol));
};

// The details file without its heading and Pain line, as HTML.
const details = async (file) => {
  const text = await readFile(path.join(TASKS_DIR, file), "utf8").catch((err) => {
    if (err.code === "ENOENT") return "";
    throw err;
  });
  const lines = text.split(/\r?\n/);
  const painAt = lines.findIndex((l, i) => i < 5 && l.startsWith("Pain:"));
  return marked.parse(lines.slice(painAt + 1).join("\n").trim());
};

// The answers of this run, newest last, for undo and for the skips.
const answers = [];

const state = async () => {
  let { tasks } = await readList();
  const open = tasks.filter((t) => t.status !== "x");
  if (!open.length) return { done: true, empty: true };
  if (!open.some((t) => t.status === ".")) {
    await setStatus(open[0].id, ".");
    answers.push({ id: open[0].id, dotted: true, auto: true });
    ({ tasks } = await readList());
  }
  const live = tasks.filter((t) => t.status !== "x");
  const lastDotAt = live.findLastIndex((t) => t.status === ".");
  const held = live[lastDotAt];
  const skipped = new Set(answers.filter((a) => !a.dotted).map((a) => a.id));
  const below = live.slice(lastDotAt + 1);
  const next = below.find((t) => t.status === " " && !skipped.has(t.id));
  const card = async (t) => t && { id: t.id, pain: t.pain, details: await details(t.file) };
  return {
    held: await card(held),
    next: await card(next),
    position: next ? live.indexOf(next) + 1 : live.length,
    total: live.length,
    dots: live.map((t) => (t.status === "." ? "dotted" : skipped.has(t.id) ? "skipped" : "")),
    canUndo: answers.some((a) => !a.auto),
    done: !next,
  };
};

const body = async (req) => {
  let data = "";
  for await (const chunk of req) data += chunk;
  return data ? JSON.parse(data) : {};
};

const page = sirv(HERE, { dev: true });
const fonts = sirv(FONT_DIR, { dev: true });

const server = createServer(async (req, res) => {
  const send = (value) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(value));
  };
  try {
    if (req.method === "GET" && req.url === "/api/state") return send(await state());
    if (req.method === "POST" && req.url === "/api/answer") {
      const { id, dot } = await body(req);
      if (dot) await setStatus(id, ".");
      answers.push({ id, dotted: Boolean(dot) });
      return send(await state());
    }
    if (req.method === "POST" && req.url === "/api/undo") {
      const lastAt = answers.findLastIndex((a) => !a.auto);
      if (lastAt !== -1) {
        const [last] = answers.splice(lastAt, 1);
        if (last.dotted) await setStatus(last.id, " ");
      }
      return send(await state());
    }
    if (req.url.startsWith("/fonts/")) {
      req.url = req.url.slice("/fonts".length);
      return fonts(req, res, () => { res.writeHead(404); res.end(); });
    }
    return page(req, res, () => { res.writeHead(404); res.end(); });
  } catch (err) {
    // The page shows this text, then the server stops loudly.
    res.writeHead(500, { "content-type": "text/plain" });
    res.end(String(err.stack ?? err));
    setImmediate(() => { throw err; });
  }
});

const port = await getPort();
server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`Dotting ${path.relative(ROOT, LIST)} at ${url}. Ctrl+C stops.`);
  if (!process.env.FVP_NO_OPEN) open(url);
});

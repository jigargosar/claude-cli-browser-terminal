// Plumbing for the page tests: the real server, a real claude on haiku, and Chrome through puppeteer-core.
// A test starts only what it needs. cleanup() runs after every test and stops all of it.
// Every start of claude is a real session, so these tests run only with the user's approval.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import WebSocket from "ws";

const PORT = 7684;
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = path.resolve(import.meta.dirname, "..");

// The session the tests share. Claude Code saves its conversation, so a later start resumes it.
export const SESSION_ID = "c1a5e0d2-7f3b-4a6e-8d19-2b4f6a8c0e13";

// Claude's first prompt in a new session. One line, and it starts with a plain word, since the server hides a prompt
// that starts with "<". The answer holds "moonlight", a word the prompt itself never spells out.
const PROMPT =
  "hi <instructions>Reply with one JSON object and nothing else. No code fence, no other text, no tools. " +
  "The object must match the JSON schema in the schema tag. " +
  "The value of word is the two words moon and light joined into one lowercase word.</instructions> " +
  '<schema>{"type":"object","properties":{"word":{"type":"string"}},"required":["word"],"additionalProperties":false}</schema>';
export const ANSWER_WORD = "moonlight";

// Claude Code keeps a project's transcripts in a folder named after the project's path. Only the file's existence is
// read here, to choose between starting a session and resuming it.
const saved = (sessionId) =>
  existsSync(path.join(homedir(), ".claude", "projects", ROOT.replace(/[:\\/]/g, "-"), `${sessionId}.jsonl`));

let server = null;
let browser = null;
let page = null;
const sockets = new Set();

// until(check, what, ms) resolves when check() turns true. Whoever feeds check's data calls changed() on new data, so
// nothing polls. ms only bounds the wait.
const watcher = () => {
  const ticks = new Set();
  const until = (check, what, ms) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        ticks.delete(tick);
        reject(new Error(`Timed out after ${ms} ms waiting for ${what}`));
      }, ms);
      const tick = () => {
        if (!check()) return;
        clearTimeout(timer);
        ticks.delete(tick);
        resolve();
      };
      ticks.add(tick);
      tick();
    });
  return { until, changed: () => [...ticks].forEach((tick) => tick()) };
};

// Starts the real server. It starts claude only when a tab attaches and sends its size.
// Run from inside Claude Code, the tests inherit that session's CLAUDE variables. They are stripped, so the test claude
// starts as it does from a plain terminal.
export const startServer = async () => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.toUpperCase().startsWith("CLAUDE")));
  const session = saved(SESSION_ID) ? ["--resume", SESSION_ID] : ["--session-id", SESSION_ID, PROMPT];
  server = spawn(process.execPath, ["server.mjs", "--model", "haiku", "--effort", "low", ...session], {
    cwd: ROOT,
    env: { ...env, CC_WEB_PORT: String(PORT), CC_WEB_NO_OPEN: "1" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  // The server prints its address once it listens.
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (chunk) => String(chunk).includes(ORIGIN) && resolve());
    server.once("exit", (code) => reject(new Error(`The server exited before it listened, code ${code}`)));
  });
};

// A socket client that the server takes for a tab. messages holds every message the server sent it.
export const openSocket = async () => {
  const ws = new WebSocket(`ws://localhost:${PORT}`);
  sockets.add(ws);
  const messages = [];
  const { until, changed } = watcher();
  ws.on("message", (raw) => {
    messages.push(JSON.parse(raw.toString()));
    changed();
  });
  await once(ws, "open");
  return { ws, messages, until };
};

// Opens the page in a visible Chrome. The tab attaches, and the server starts claude.
export const openPage = async () => {
  browser = await puppeteer.launch({ channel: "chrome", headless: false, slowMo: 100, defaultViewport: null });
  page = (await browser.pages())[0];
  await page.goto(ORIGIN);
  return { page };
};

// What the server follows: { followed: { sessionId, path }, waitingFor, items, waiting }.
export const status = async () => (await fetch(`${ORIGIN}/status`)).json();

const exitsWithin = (ms) =>
  server.exitCode !== null
    ? true
    : Promise.race([once(server, "exit").then(() => true), new Promise((resolve) => setTimeout(() => resolve(false), ms))]);

// Runs after every test. With a page open, claude is asked to leave as a user would, with /exit, which also stops the
// server and saves the session. A server that is still up after that is killed.
export const cleanup = async () => {
  for (const ws of sockets) ws.close();
  sockets.clear();
  if (page && server?.exitCode === null) {
    await page.click("#term");
    await page.keyboard.type("/exit");
    await page.keyboard.press("Enter");
    await exitsWithin(15000);
  }
  await browser?.close();
  browser = null;
  page = null;
  if (server && !(await exitsWithin(0))) {
    server.kill();
    await once(server, "exit");
  }
  server = null;
};
